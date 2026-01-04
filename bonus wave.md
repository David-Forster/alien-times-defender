# feature: bonus wave


## terminology
 * **PS** - puzzle ship
 * **GS** - gun ship
 * **bonus wave** - special bonus round in waveChallenge game mode. the player cannot lose a life (i.e GS) in this round
 * **formation** - a single file line of puzzle ships 

## outline 

introduce a new "bonus" wave. this wave has disinctly different rules and game play from the other waves in "wave challenge" mode.

the bonus wave kicks in starting at wave 3 and repeats every fourth stage thereafter (like 7, 11, etc)

multiple puzzle ships (PS) will fly onto screen either from the top left, top right or top center of the screen.

A tight formation of exactly 20 puzzle ships materializes and dives in from the sides in five distinct groups, following predetermined looping patterns—single-file rows, double-width dives alternating sides, or long sweeping lines. 

for example, the 1st PS to enter will follow a sweeping curved path around the screen (always staying in the rectangular region ABOVE the gun ship thus never able to collide wit the gun ship). the subsequent puzzle ships will follow the lead PS exactly, one after the other, tracing out the same curved path. 

each puzzle ship will have its "puzzle" displayed above its ship (the specific puzzle is determined following normal puzzle selection rules) 

these puzzles ships do NOT drop bombs

example: 4 puzzles ship formation flies onto the screen from the top left, in a line, each following the one in front. PS1 3x4 then PS2 8x9 then PS3 12x12 an finally PS4 4x5. after swooping around the screen in a wide arc the puzzles ships leave the screen top center one after the other.

the player can enter the solution to ANY of the presented puzzles. if correct, the puzzle ship or ships with that solution explodes and points are awarded. if the solution entered matches no PS puzzles then nothing happens.

if a PS leaves the screen then the player can no longer enter that solution as the PS is no longer active

if the player manages to enter ALL solutions for all puzzle ships in the current formation then a special bonus is awarded on top of normal individual puzzleship scoring - e.g 100 points per puzzle ship.

if the player manages to destroy all 20 puzzle ships in a bonus wave then an additional 5000 points are awarded

prev example continued: PS1, PS2, PS3 and PS4 are on screen swooping around their predetermined trajectory. Player enters 72 and PS2 is destroyed - 100 points is awarded to the player. Player then enters 144 and PS3 explodes. PS1 has just left the screen as the player enters 12 but this is not awarded points as it is too late. Player then enters 20 and PS4 explodes (100 points) before it can exit the screen. If the player had been quick enough to answer PS1 then they would have destroyed all 4 in the mini-wave and receive a bonus 800 points.

a few seconds after one formation leaves the screen or is destroyed the next formation  begins

## notes on integration into existing waveChallenge

1. constants/waveConfig.ts should be enhanced to include bonus wave rounds.
2. configurable elements are:
    1. number of PS in a bonus wave
    2. number of PS in a formation
    3. the path the formation takes - 4 predefined paths
    4. the total time a formation is on screen - the shorter the time the faster te formation moves
    5. points awarded per PS
    6. entire formation destroyed bonus points
    7. bonus wave destroyed points

