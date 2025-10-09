create or replace function get_subscriptions_in_range(p_start_date date, p_end_date date)
returns table (
    id uuid,
    amount numeric(10, 2),
    title varchar(255),
    description varchar(1000),
    logo_url varchar(255),
    period subscription_period,
    interval_in_days integer,
    category_id uuid,
    user_id text,
    organization_id text,
    start_date date,
    due_date date
) as $$
begin
    return query
    with recursive all_due_dates as (
        select
            s.id,
            s.amount,
            s.title,
            s.description,
            s.logo_url,
            s.period,
            s.interval_in_days,
            s.category_id,
            s.user_id,
            s.organization_id,
            s.start_date,
            s.start_date as due_date
        from
            subscriptions s
        where
            s.start_date <= p_end_date

        union all

        select
            s.id,
            s.amount,
            s.title,
            s.description,
            s.logo_url,
            s.period,
            s.interval_in_days,
            s.category_id,
            s.user_id,
            s.organization_id,
            s.start_date,
            case
                when s.period = 'daily' then add.due_date + interval '1 day'
                when s.period = 'weekly' then add.due_date + interval '1 week'
                when s.period = 'monthly' then add.due_date + interval '1 month'
                when s.period = 'quarterly' then add.due_date + interval '3 month'
                when s.period = 'semi-annually' then add.due_date + interval '6 month'
                when s.period = 'yearly' then add.due_date + interval '1 year'
                else add.due_date + (s.interval_in_days || ' day')::interval
            end as due_date
        from
            all_due_dates add
            join subscriptions s on s.id = add.id
        where
            case
                when s.period = 'daily' then add.due_date + interval '1 day'
                when s.period = 'weekly' then add.due_date + interval '1 week'
                when s.period = 'monthly' then add.due_date + interval '1 month'
                when s.period = 'quarterly' then add.due_date + interval '3 month'
                when s.period = 'semi-annually' then add.due_date + interval '6 month'
                when s.period = 'yearly' then add.due_date + interval '1 year'
                else add.due_date + (s.interval_in_days || ' day')::interval
            end <= p_end_date
    )
    select
        add.id,
        add.amount,
        add.title,
        add.description,
        add.logo_url,
        add.period,
        add.interval_in_days,
        add.category_id,
        add.user_id,
        add.organization_id,
        add.start_date,
        add.due_date::date
    from
        all_due_dates add
    where
        add.due_date between p_start_date and p_end_date;
end;
$$ language plpgsql;