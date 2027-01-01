---
title: Schedules
description: How to run templates on a cron schedule, set the scheduler timezone, and pass task parameters, with example use cases.
---

# Schedules

The schedule function in Semaphore allows to automate the execution of templates (e.g. playbook runs) at predefined intervals. This feature allows to implement routine automation tasks, such as regular backups, compliance checks, system updates, and more.

Make sure to restart the Semaphore service after making changes for them to take effect.

[//]: # (## Setup and configuration)

## Timezone configuration {#timezone-configuration}

By default, the schedule feature operates in the UTC timezone. However, this can be customized to match your local timezone or specific requirements.

You can change the timezone by updating the configuration file or setting an environment variable:

1. **Using the configuration file**:  
    Add or update the `timezone` field in your Semaphore configuration file:
    ```json
    {
      "schedule": {
        "timezone": "America/New_York"
      }
    }
    ```

2. **Using an environment variable**:  
    Set the `SEMAPHORE_SCHEDULE_TIMEZONE` environment variable:
    ```bash
    export SEMAPHORE_SCHEDULE_TIMEZONE="America/New_York"
    ```

For a list of valid timezone values, refer to the [IANA Time Zone Database](https://www.iana.org/time-zones).

### Accessing the schedule feature {#accessing-the-schedule-feature}

1. Log in to the Semaphore web interface
2. Navigate to the "Schedule" tab in the main navigation menu
3. Click the "New Schedule" button in the top right corner to create a new schedule

![](/assets/schedule01.png)

### Creating a new schedule {#creating-a-new-schedule}

When creating a new schedule, you'll need to configure the following options:

| Field | Description |
|-------|-------------|
| Name | A descriptive name for the scheduled task |
| Template | The specific Task Template to execute |
| Timing | Either in cron format for more fexibility or using the built-in options for common intervals |

![](/assets/schedule02.png) ![](/assets/schedule03.png)

### Alerts {#alerts}

A schedule can use the alerts of its template or a different set of project alerts, so
tasks started by the schedule report elsewhere than manual runs. See
[Schedule alerts](./alerts#schedule-alerts).

### Cron format syntax {#cron-format-syntax}

The schedule uses standard cron syntax with five fields:

```
┌─────── minute (0-59)
│ ┌────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌───── month (1-12)
│ │ │ │ ┌───── day of week (0-6) (Sunday=0)
│ │ │ │ │
│ │ │ │ │
* * * * *
```

Examples:
- `*/15 * * * *` - Run every 15 minutes
- `0 2 * * *` - Run at 2:00 AM every day
- `0 0 * * 0` - Run at midnight on Sundays
- `0 9 1 * *` - Run at 9:00 AM on the first day of every month

Very helpful cron expression generator: [https://crontab.guru/](https://crontab.guru/)

## Use cases {#use-cases}

### System maintenance {#system-maintenance}

```yaml
# Example playbook for system updates
---
- hosts: all
  become: yes
  tasks:
    - name: Update apt cache
      apt:
        update_cache: yes

    - name: Upgrade all packages
      apt:
        upgrade: yes

    - name: Remove dependencies that are no longer required
      apt:
        autoremove: yes
```

Schedule this playbook to run weekly during off-hours to ensure systems stay up-to-date.

### Backup operations {#backup-operations}

Create schedules for database backups with different frequencies:
- Daily backups that retain for one week
- Weekly backups that retain for one month
- Monthly backups that retain for one year

### Compliance checks {#compliance-checks}

Schedule regular compliance scans to ensure systems meet security requirements:

```yaml
# Example compliance check playbook
---
- hosts: all
  tasks:
    - name: Run compliance checks
      script: /path/to/compliance_script.sh

    - name: Collect compliance reports
      fetch:
        src: /var/log/compliance-report.log
        dest: reports/{{ inventory_hostname }}/
        flat: yes
```

### Environment provisioning and cleanup {#environment-provisioning-and-cleanup}

For development or testing environments. Schedule cloud environment creation in the morning and teardown in the evening to optimize costs.

## Best practices {#best-practices}

* Use descriptive names for schedules that indicate both function and timing (e.g. "Weekly-Backup-Sunday-2AM")
* Avoid scheduling too many resource-intensive tasks concurrently
* Consider the effect of long-running scheduled tasks on other schedules
* Test schedules with short intervals before setting up production schedules with longer intervals
* Document the purpose and expected outcomes of scheduled tasks
* Monitor that scheduled runs actually happen (see below)

### Detect missed runs {#detect-missed-runs}

[Alerts](./alerts#schedule-alerts) report on tasks that run. They can't report a run that never started, for example when the Semaphore server is down or a schedule was disabled by mistake. To catch that, end the playbook with a call to a heartbeat (dead man's switch) monitor that expects one ping per scheduled interval and alerts you when a ping is late. Any service that speaks the [Healthchecks ping API](https://healthchecks.io/docs/http_api/) works, such as Healthchecks.io, a self-hosted Healthchecks instance, or [Heartbell](https://heartbell.dev/).

```yaml
- name: Nightly backup
  hosts: db_servers
  any_errors_fatal: true   # stop before the ping if any host fails
  tasks:
    - name: Run the backup
      ansible.builtin.command: /usr/local/bin/backup.sh

- name: Report the run to the heartbeat monitor
  hosts: localhost
  gather_facts: false
  tasks:
    - name: Ping the check
      ansible.builtin.uri:
        url: "{{ heartbeat_url }}"
        method: POST
        timeout: 10
      register: ping
      retries: 3
      delay: 5
      until: ping is succeeded
      no_log: true   # keep the ping URL out of the task log
```

Store `heartbeat_url` (for example `https://hc-ping.com/<uuid>`) as a secret in the template's [variable group](./environment), not in plain extra variables: anyone with the URL can ping the check and hide a missed run. Make sure the inventory group isn't empty, or the first play is skipped and the ping is sent anyway. Set the monitor's period to match the schedule's cron expression.

---

## Task parameters {#task-parameters}

Schedules can pass parameters to tasks. Enable prompts for the required fields in the template, then define parameter values in the schedule configuration so each run supplies the desired overrides (for example branch, variables, flags).
