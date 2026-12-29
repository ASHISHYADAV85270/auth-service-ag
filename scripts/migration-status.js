
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const MIGRATIONS_DIR = path.resolve('migrations');
const MIGRATIONS_TABLE = 'pgmigrations';

async function checkMigrationStatus() {
    try {
        // Read all migration files
        const files = fs.readdirSync(MIGRATIONS_DIR)
            .filter(file => /\.(js|cjs|mjs|ts|sql)$/.test(file))
            .filter(file => /^\d+/.test(file))
            .sort();

        // Check whether migration history table exists
        const tableCheck = await pool.query(`
            SELECT to_regclass('public.${MIGRATIONS_TABLE}') AS table_name;
        `);

        let executed = new Set();

        // Fetch executed migrations only if table exists
        if (tableCheck.rows[0].table_name) {
            const result = await pool.query(`
                SELECT name
                FROM public.${MIGRATIONS_TABLE}
                ORDER BY id;
            `);

            executed = new Set(result.rows.map(row => row.name));
        }

        console.log('\n========== MIGRATION STATUS ==========\n');

        let completed = 0;
        let pending = 0;

        for (const file of files) {
            const migrationName = file.replace(
                /\.(js|cjs|mjs|ts|sql)$/,
                ''
            );

            const isExecuted = executed.has(migrationName);

            if (isExecuted) {
                completed++;
                console.log(`✅ DONE    ${file}`);
            } else {
                pending++;
                console.log(`⏳ PENDING ${file}`);
            }
        }

        console.log('\n======================================');
        console.log(`Total migrations : ${files.length}`);
        console.log(`Completed        : ${completed}`);
        console.log(`Pending          : ${pending}`);
        console.log('======================================\n');

    } catch (error) {
        console.error('Migration status error:', error.message);
    } finally {
        await pool.end();
    }
}

checkMigrationStatus();
