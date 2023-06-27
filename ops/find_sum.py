#!/usr/bin/env python3

import itertools
import sys
from decimal import Decimal

sequence = [Decimal(d.strip()) for d in sys.stdin.readline().split(" ") if d]
target = Decimal(sys.stdin.readline().strip())

for i in range(len(sequence)):
    for combo in itertools.combinations(sequence, i):
        if sum(combo) == target:
            print([str(x) for x in combo])

