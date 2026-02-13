// ============================================
// DATABASE CONNECTION FILE
// ============================================

const mysql = require('mysql2');
require('dotenv').config();

// Create MySQL connection pool (better performance)
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'portfolio_builder',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10, // Maximum connections
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Convert pool to use promises (async/await)
const promisePool = pool.promise();

// Test database connection
async function testConnection() {
    try {
        const [rows] = await promisePool.query('SELECT 1 + 1 AS result');
        console.log('✅ Database connection test passed:', rows[0].result === 2 ? 'OK' : 'Error');
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
}

// User functions
const db = {
    // ============ USER FUNCTIONS ============
    
    // Create new user
    // Create new user (UPDATED VERSION)
    async createUser(userData) {
        try {
            const sql = `INSERT INTO users (full_name, email, password_hash, phone_number) 
                        VALUES (?, ?, ?, ?)`;
            const [result] = await promisePool.execute(sql, [
                userData.full_name,
                userData.email,
                userData.password_hash,
                userData.phone || null  // Handle optional phone
            ]);
            return { success: true, userId: result.insertId };
        } catch (error) {
            console.error('Database error creating user:', error);
            return { success: false, error: error.message };
        }
    },

    // Find user by email
    async findUserByEmail(email) {
        try {
            const sql = `SELECT * FROM users WHERE email = ?`;
            const [rows] = await promisePool.execute(sql, [email]);
            return rows[0] || null;
        } catch (error) {
            console.error('Error finding user:', error);
            return null;
        }
    },

    // Find user by ID
    async findUserById(id) {
        try {
            const sql = `SELECT id, full_name, email, created_at FROM users WHERE id = ?`;
            const [rows] = await promisePool.execute(sql, [id]);
            return rows[0] || null;
        } catch (error) {
            console.error('Error finding user by ID:', error);
            return null;
        }
    },

    // ============ PORTFOLIO FUNCTIONS ============
    
    // Create portfolio
    async createPortfolio(userId, portfolioData) {
        try {
            const sql = `INSERT INTO portfolios (user_id, portfolio_name, template_type, portfolio_data) 
                        VALUES (?, ?, ?, ?)`;
            const [result] = await promisePool.execute(sql, [
                userId,
                portfolioData.portfolio_name,
                portfolioData.template_type,
                JSON.stringify(portfolioData.portfolio_data)
            ]);
            return { success: true, portfolioId: result.insertId };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Get user's portfolios
    async getUserPortfolios(userId) {
        try {
            const sql = `SELECT * FROM portfolios WHERE user_id = ? ORDER BY created_at DESC`;
            const [rows] = await promisePool.execute(sql, [userId]);
            return rows;
        } catch (error) {
            console.error('Error getting portfolios:', error);
            return [];
        }
    },

    // Get portfolio by ID
    async getPortfolioById(portfolioId, userId = null) {
        try {
            let sql = `SELECT * FROM portfolios WHERE portfolio_id = ?`;
            let params = [portfolioId];
            
            if (userId) {
                sql += ` AND user_id = ?`;
                params.push(userId);
            }
            
            const [rows] = await promisePool.execute(sql, params);
            return rows[0] || null;
        } catch (error) {
            console.error('Error getting portfolio:', error);
            return null;
        }
    },

    // Update portfolio
    async updatePortfolio(portfolioId, userId, portfolioData) {
        try {
            const sql = `UPDATE portfolios 
                        SET portfolio_name = ?, template_type = ?, portfolio_data = ?, updated_at = CURRENT_TIMESTAMP
                        WHERE portfolio_id = ? AND user_id = ?`;
            const [result] = await promisePool.execute(sql, [
                portfolioData.portfolio_name,
                portfolioData.template_type,
                JSON.stringify(portfolioData.portfolio_data),
                portfolioId,
                userId
            ]);
            return { success: result.affectedRows > 0 };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Delete portfolio
    async deletePortfolio(portfolioId, userId) {
        try {
            const sql = `DELETE FROM portfolios WHERE portfolio_id = ? AND user_id = ?`;
            const [result] = await promisePool.execute(sql, [portfolioId, userId]);
            return { success: result.affectedRows > 0 };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // ============ TEMPLATE FUNCTIONS ============
    
    // Get all templates
    async getTemplates() {
        try {
            const sql = `SELECT * FROM templates WHERE is_active = TRUE`;
            const [rows] = await promisePool.execute(sql);
            return rows;
        } catch (error) {
            console.error('Error getting templates:', error);
            return [];
        }
    },

    // ============ UTILITY FUNCTIONS ============
    
    // Test connection
    testConnection,

    // Get pool for direct query access
    getPool: () => promisePool,

    // Execute raw query (for debugging)
    async query(sql, params = []) {
        try {
            const [rows] = await promisePool.execute(sql, params);
            return rows;
        } catch (error) {
            console.error('Query error:', error);
            throw error;
        }
    }
};

// Export database functions
module.exports = db;