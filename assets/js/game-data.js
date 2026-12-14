/*
                      ▄▄██████▄▄
                     ████████████
   ▄▄██████▄▄        ███ ████ ███
 ▄████████████▄       ██████████
██▄███████████▀     ▄█▀ ██  ██ ▀█▄
 ▀███▀▀▀███▀▀      ▀▀   ▀    ▀   ▀▀
*/
// Kirpi Runner data: balance values and pixel sprites (no game logic here).
// Tweak difficulty in KIRPI_RUNNER_CFG; sprites are drawn as text rows.
'use strict';

// Balance values (all per 60 FPS frame)
const KIRPI_RUNNER_CFG = {
    gravity: 0.26,
    jumpVelocity: -4.6,
    jumpCut: -1.6,        // releasing early cuts the jump: tap = small hop
    octoGravity: 0.20,    // floatier underwater arc in octopus mode
    octoJumpVelocity: -4.0,
    octoJumpCut: -1.3,
    octoInkVelocity: -3.4,// mid-air ink boost in octopus mode
    jumpBuffer: 7,        // a press shortly before landing still counts
    startSpeed: 2.6,
    maxSpeed: 6,
    accel: 0.0008,
    droneFrom: 150,       // score where flying drones start
    appleChance: 0.35,
    applePoints: 10,
    deathDelay: 55,       // frames before the game over screen shows up
};

const KIRPI_RUNNER_SPRITES = (() => {
    // Sprites: '#' main color, 's' second color, '.' empty
    const KIRPI_BODY = [
        '.....######....',
        '...##########..',
        '..############.',
        '.##############',
        '###############',
        '##############.',
        '.############..',
    ];
    const KIRPI_LEGS = [
        '..###...###....',
        '.###.....###...',
    ];
    // The site's kirpi looks left; in the game it runs right, so mirror it
    const mirror = rows => rows.map(r => [...r].reverse().join(''));
    const KIRPI_RIGHT = mirror(KIRPI_BODY);
    const KIRPI_LEGS_RIGHT = mirror(KIRPI_LEGS);
    const EYE_X = 12;

    const BUG = [
        '..#..#..',
        '.######.',
        '########',
        '#.####.#',
        '.######.',
        '#.#..#.#',
    ];
    const TOWER = [
        '.###.', '#####', '#.#.#', '#####', '#####', '#.#.#',
        '#####', '#####', '#.#.#', '#####', '#####', '#####',
    ];
    const DRONE = [
        ['##......##', '.########.', '..##ss##..', '...#..#...'],
        ['.##....##.', '.########.', '..##ss##..', '...#..#...'],
    ];
    const APPLE = ['...s.', '..s..', '.###.', '#####', '#####', '.###.'];

    const OCTO_BODY = [
        '....#######....',
        '..###sss#####..',
        '.##s##########.',
        '.##############',
        '.##############',
        '..###########..',
        '.##..##.##..##.',
    ];
    const OCTO_LEGS = [
        '##..##...##..##',
        '.##..##.##..##.',
    ];
    const OCTO_EYES_X = [8, 11];
    const PEARL = ['.....', '.sss.', '#s###', '#####', '#####', '.###.'];

    const MINE = [
        '#..##..#',
        '.######.',
        '###ss###',
        '###ss###',
        '.######.',
        '#..##..#',
    ];
    const CORAL = [
        '..s..', 's.#..', '#.#.s', '###.#', '.####', '.###.',
        's.##.', '####.', '.###s', '.####', '.###.', '#####',
    ];
    const JELLY = [
        ['..######..', '.##ssss##.', '##########', '.#.#..#.#.'],
        ['..######..', '.##ssss##.', '.########.', '#..#..#..#'],
    ];

    return {
        KIRPI_RIGHT, KIRPI_LEGS_RIGHT, EYE_X,
        OCTO_BODY, OCTO_LEGS, OCTO_EYES_X, PEARL,
        BUG, TOWER, DRONE, APPLE,
        MINE, CORAL, JELLY,
        bodyRows: KIRPI_BODY.length,
    };
})();
