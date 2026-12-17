## once
| koşu | perf | FCP ms | LCP ms | TBT ms | SI ms | CLS |
|---|---|---|---|---|---|---|
| lh-once-1.json | 76 | 1971 | 2557 | 841 | 2288 | 0.000 |
| lh-once-2.json | 82 | 1910 | 2468 | 542 | 1910 | 0.023 |
| lh-once-3.json | 85 | 1874 | 2410 | 462 | 1874 | 0.023 |
| lh-once-4.json | 80 | 1947 | 2529 | 626 | 1947 | 0.000 |
| lh-once-5.json | 91 | 1859 | 2333 | 282 | 1859 | 0.023 |
| MEDYAN (n=5) | 82 | 1910 | 2468 | 542 | 1910 | 0.023 |


## sonra
| koşu | perf | FCP ms | LCP ms | TBT ms | SI ms | CLS |
|---|---|---|---|---|---|---|
| lh-sonra-1.json | 96 | 1885 | 2529 | 64 | 1885 | 0.023 |
| lh-sonra-2.json | 96 | 1883 | 2509 | 14 | 1883 | 0.023 |
| lh-sonra-3.json | 96 | 1885 | 2509 | 19 | 1885 | 0.023 |
| lh-sonra-4.json | 95 | 1923 | 2577 | 90 | 1923 | 0.023 |
| lh-sonra-5.json | 96 | 1818 | 2587 | 12 | 1818 | 0.023 |
| MEDYAN (n=5) | 96 | 1885 | 2529 | 19 | 1885 | 0.023 |


## masa-once
| koşu | perf | FCP ms | LCP ms | TBT ms | SI ms | CLS |
|---|---|---|---|---|---|---|
| lh-masa-once-1.json | 95 | 437 | 545 | 177 | 814 | 0.052 |
| lh-masa-once-2.json | 99 | 431 | 538 | 79 | 595 | 0.052 |
| lh-masa-once-3.json | 100 | 425 | 514 | 42 | 534 | 0.052 |
| MEDYAN (n=3) | 99 | 431 | 538 | 79 | 595 | 0.052 |

## Ayrıntı: lh-masa-once-2.json (medyan TBT koşusu)
Lighthouse 12.8.2 | UA throttling: simulate {'rttMs': 40, 'throughputKbps': 10240, 'requestLatencyMs': 0, 'downloadThroughputKbps': 0, 'uploadThroughputKbps': 0, 'cpuSlowdownMultiplier': 1}

## masa-sonra
| koşu | perf | FCP ms | LCP ms | TBT ms | SI ms | CLS |
|---|---|---|---|---|---|---|
| lh-masa-sonra-1.json | 96 | 484 | 618 | 129 | 1247 | 0.052 |
| lh-masa-sonra-2.json | 99 | 489 | 626 | 42 | 844 | 0.052 |
| lh-masa-sonra-3.json | 100 | 429 | 523 | 0 | 674 | 0.052 |
| MEDYAN (n=3) | 99 | 484 | 618 | 42 | 844 | 0.052 |

## Ayrıntı: lh-masa-sonra-2.json (medyan TBT koşusu)
Lighthouse 12.8.2 | UA throttling: simulate {'rttMs': 40, 'throughputKbps': 10240, 'requestLatencyMs': 0, 'downloadThroughputKbps': 0, 'uploadThroughputKbps': 0, 'cpuSlowdownMultiplier': 1}

## masa2-once
| koşu | perf | FCP ms | LCP ms | TBT ms | SI ms | CLS |
|---|---|---|---|---|---|---|
| lh-masa2-once-1.json | 88 | 449 | 622 | 275 | 845 | 0.052 |
| lh-masa2-once-2.json | 98 | 440 | 553 | 109 | 671 | 0.052 |
| lh-masa2-once-3.json | 100 | 432 | 531 | 62 | 580 | 0.052 |
| MEDYAN (n=3) | 98 | 440 | 553 | 109 | 671 | 0.052 |

## Ayrıntı: lh-masa2-once-2.json (medyan TBT koşusu)
Lighthouse 12.8.2 | UA throttling: simulate {'rttMs': 40, 'throughputKbps': 10240, 'requestLatencyMs': 0, 'downloadThroughputKbps': 0, 'uploadThroughputKbps': 0, 'cpuSlowdownMultiplier': 1}

## masa2-sonra
| koşu | perf | FCP ms | LCP ms | TBT ms | SI ms | CLS |
|---|---|---|---|---|---|---|
| lh-masa2-sonra-1.json | 100 | 433 | 541 | 0 | 578 | 0.052 |
| lh-masa2-sonra-2.json | 92 | 467 | 607 | 207 | 943 | 0.052 |
| lh-masa2-sonra-3.json | 100 | 433 | 532 | 0 | 545 | 0.052 |
| MEDYAN (n=3) | 100 | 433 | 541 | 0 | 578 | 0.052 |

## Ayrıntı: lh-masa2-sonra-3.json (medyan TBT koşusu)
Lighthouse 12.8.2 | UA throttling: simulate {'rttMs': 40, 'throughputKbps': 10240, 'requestLatencyMs': 0, 'downloadThroughputKbps': 0, 'uploadThroughputKbps': 0, 'cpuSlowdownMultiplier': 1}

