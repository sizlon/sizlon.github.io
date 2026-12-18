---
title: "Upgrading an old PHP site to PHP 8: what breaks and a safe order"
description: "What breaks when moving PHP 5 or 7 to PHP 8, and a safe order for the upgrade."
date: "2026-12-19"
service: php
eyebrow: "Blog"
metaTitle: "Upgrading PHP 5 or 7 to PHP 8: what breaks and a safe order"
---

If your website still runs on PHP 5 or PHP 7, it has not received official security fixes since November 2022 or earlier. The PHP project supports each version for about four years: two years of bug and security fixes, then two years of security fixes only. After that, newly found security holes in that version are not patched.

This matters even when the site "works fine". Attackers look for servers with known, unpatched problems, and an old PHP runtime has them. Hosting providers can also drop old versions from their plans. When that happens, the upgrade is no longer something you plan. It is forced on you, usually at a bad time.

## When each PHP version stops getting fixes

| PHP version | Security fixes end |
|---|---|
| 5.6 | 31 Dec 2018 |
| 7.0 | 10 Jan 2019 |
| 7.1 | 1 Dec 2019 |
| 7.2 | 30 Nov 2020 |
| 7.3 | 6 Dec 2021 |
| 7.4 | 28 Nov 2022 |
| 8.0 | 26 Nov 2023 |
| 8.1 | 31 Dec 2025 |
| 8.2 | 31 Dec 2026 |
| 8.3 | 31 Dec 2027 |
| 8.4 | 31 Dec 2028 |
| 8.5 | 31 Dec 2029 |

Every version before 8.2 already gets no security fixes, and 8.2 itself stops getting them on 31 December 2026. If you upgrade now, aim for PHP 8.4 or newer, so you have several years before the next move. Dates are from the official [supported versions](https://www.php.net/supported-versions.php) and [end-of-life](https://www.php.net/eol.php) pages.

## What usually breaks

Old code rarely breaks everywhere at once. It breaks in a handful of predictable places, and the version you start from decides which ones you will meet.

### If you are coming from PHP 5

- **The old `mysql_*` functions are gone.** The original MySQL extension was removed in PHP 7.0. Code has to move to `mysqli` or PDO. On older sites this is often the biggest single job, because database calls are spread across many files.
- **Other removed extensions.** `ereg` (old regular expressions) and `mssql` were removed in PHP 7.0 as well.
- **Old-style constructors stop working.** In PHP 8, a method with the same name as its class is no longer treated as the constructor. It has to be renamed to `__construct()`.

### If you are coming from PHP 7 (and from 5)

- **Removed functions.** PHP 8.0 removed functions such as `create_function()`, `each()`, `money_format()` and `get_magic_quotes_gpc()`. Any page that calls one of them will stop with a fatal error.
- **Comparisons give different answers.** In PHP 8, `0 == "foo"` and `0 == ""` are false. In PHP 7 they were true. Code that compares empty form input with 0 can quietly take a different path. This one is hard to find, because nothing crashes.
- **Warnings became errors.** Many things that old PHP only warned about now stop the script. Math on a non-numeric string, `count()` on something that cannot be counted, and using a constant that does not exist all throw errors in PHP 8.
- **Hidden problems become visible.** PDO now throws exceptions on database errors by default, and the `@` operator no longer hides fatal errors. Problems that were silent for years can suddenly show up as error pages.
- **Some functions return objects instead of resources.** For example, `curl_init()` now returns a `CurlHandle` object. Code that checks the result with `is_resource()` will treat it as a failure.

### New warnings in PHP 8.1 and 8.2

- **Passing `null` to built-in functions** that expect a string, such as `str_contains($text, null)`, is deprecated since 8.1. This pattern is very common in older code and can fill your logs quickly.
- **Dynamic properties are deprecated since 8.2.** Setting a property that the class never declared now raises a warning, unless the class opts in with `#[\AllowDynamicProperties]`. The clean fix is to declare the property.
- **Other 8.2 deprecations** include `utf8_encode()`, `utf8_decode()` and the `"${var}"` string syntax.

Deprecation warnings do not take your site down today. But they mark code that may stop working in a future version, so it is cheaper to fix them during this upgrade. The full lists are in the official migration guides for [PHP 7.0](https://www.php.net/manual/en/migration70.removed-exts-sapis.php), [8.0](https://www.php.net/manual/en/migration80.incompatible.php), [8.1](https://www.php.net/manual/en/migration81.deprecated.php) and [8.2](https://www.php.net/manual/en/migration82.deprecated.php).

## A safe order for the upgrade

The safest upgrades change nothing on the live site until the new version has already run somewhere else. This is the order I recommend.

1. **Start with an audit.** Find out which PHP version you run, which framework or CMS version, which libraries and extensions the code depends on, and where the removed functions are used. The result should be a list of what will break and a rough size for each item. Nothing on the live server changes in this step.
2. **Build a test copy.** Set up a staging server with the target PHP version and a copy of the site and its data. Remove or mask personal data if the copy is not as well protected as production. Turn on full error reporting there, so every warning shows up.
3. **Upgrade in steps, not in one jump.** From PHP 5, it is usually easier to reach PHP 7.4 first, fix what breaks, and then move to PHP 8. Jumping straight to 8 gives you every error at once, and it becomes hard to tell which change caused which problem. Update the framework and libraries along the way, because old versions often do not run on PHP 8. Keep each step in version control so you can go back.
4. **Test what the business depends on.** Check logins, payments, contact and order forms, outgoing emails, file uploads, reports and scheduled jobs (cron). Write the checklist down so it can be repeated after every change.
5. **Deploy with a way back.** Pick a quiet time, take a full backup of code and database, and keep the old setup ready so you can switch back quickly if something goes wrong.
6. **Watch closely after go-live.** Read the error logs daily for the first week or two. Some code paths only run at the end of the month or once a quarter, so keep an eye out longer for billing and reporting jobs.

## Do it yourself or get help?

A small, well-kept site with a developer on hand can often be upgraded in-house. The harder cases are the ones where nobody fully knows the code anymore.

You can probably handle it yourself if:

- The site is small and someone on your team knows the code.
- Your framework or CMS already has a version that supports PHP 8.
- You have a staging server, or can set one up.
- You have tests, or at least a clear manual checklist of what must keep working.

Outside help is worth considering if:

- The original developer is gone and there is little documentation.
- The site handles payments or personal data.
- `mysql_*` calls or removed functions are spread across many files.
- The site uses a custom framework, or plugins that are no longer maintained.
- You cannot afford downtime, or your host has set a date to remove your PHP version.

Either way, start with the audit. It tells you how big the job is before you commit time or money to it.

## Get a PHP upgrade diagnosis

I take over and upgrade older PHP sites, including ones with no docs and no original developer. An upgrade diagnosis reviews your code, libraries and server setup, and gives you a written list of what will break on PHP 8, how big each fix is, and the order to do them in.

Prices, scope and how an upgrade runs are on the [legacy PHP upgrade](/en/php-upgrade/) page.

## Sources

- [PHP: Supported Versions](https://www.php.net/supported-versions.php)
- [PHP: Unsupported Branches (end of life)](https://www.php.net/eol.php)
- [PHP manual: Removed extensions and SAPIs in PHP 7.0](https://www.php.net/manual/en/migration70.removed-exts-sapis.php)
- [PHP manual: MySQL (original) extension introduction](https://www.php.net/manual/en/intro.mysql.php)
- [PHP manual: Backward incompatible changes in PHP 8.0](https://www.php.net/manual/en/migration80.incompatible.php)
- [PHP manual: Deprecated features in PHP 8.1](https://www.php.net/manual/en/migration81.deprecated.php)
- [PHP manual: Deprecated features in PHP 8.2](https://www.php.net/manual/en/migration82.deprecated.php)
