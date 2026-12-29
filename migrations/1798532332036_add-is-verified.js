
export const up = (pgm) => {

    pgm.addColumns('userslist', {
        is_verified: {
            type: 'boolean',
            notNull: true,
            default: false
        }
    }, {
        ifNotExists: true
    });

};

export const down = (pgm) => {

    pgm.dropColumns('userslist', 'is_verified', {
        ifExists: true
    });

};
