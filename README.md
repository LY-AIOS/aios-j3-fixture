# aios-j3-fixture

Experimental D4/D5 task-candidate repository. It exists only to give T1/T2/T3
candidates a real GitHub Actions exact-SHA CI run. It holds no secrets and no
production credentials.

Branches `task/t1`, `task/t2`, `task/t3` are the task baselines. Candidates are
pushed by the control plane to `candidate/<task>/<attempt>`. Hidden acceptance
tests are not stored here; they live in the AIOS-OPS control plane.
push trigger test 1796788655
