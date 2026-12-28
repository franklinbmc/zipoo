<?php
declare(strict_types=1);

/** A stored date as people read it: dd-mm-yyyy. Anything that is not a date is returned as it is. */
function show_date($value): string
{
    return preg_replace('/\b(\d{4})-(\d{2})-(\d{2})\b/', '$3-$2-$1', (string) $value);
}
