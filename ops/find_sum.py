#!/usr/bin/env python3

import itertools
import sys
from decimal import Decimal

sequence = [Decimal(d.strip()) for d in sys.stdin.readline().split(" ") if d]
target = Decimal(sys.stdin.readline().strip())

def brute():
  for i in range(len(sequence)):
      for combo in itertools.combinations(sequence, i):
          if sum(combo) == target:
              print([str(x) for x in combo])

def f(v, i, S, memo):
  if i >= len(v): return 1 if S == 0 else 0
  if (i, S) not in memo:  # <-- Check if value has not been calculated.
    count = f(v, i + 1, S, memo)
    count += f(v, i + 1, S - v[i], memo)
    memo[(i, S)] = count  # <-- Memoize calculated result.
  return memo[(i, S)]     # <-- Return memoized value.

def g(v, S, memo):
  subset = []
  for i, x in enumerate(v):
    # Check if there is still a solution if we include v[i]
    if f(v, i + 1, S - x, memo) > 0:
      subset.append(x)
      S -= x
  return subset


_memo = dict()

if f(sequence, 0, target, _memo) == 0: print("There are no valid subsets.")
else: print([str(x) for x in g(sequence, target, _memo)])

