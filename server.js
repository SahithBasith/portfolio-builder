// ============ IMPORT REQUIRED PACKAGES ============
const express = require('express');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const authRoutes = require('./routes/auth');
const db = require('./database/db');
const PDFDocument = require('pdfkit');
require('dotenv').config();

// ============ INITIALIZE EXPRESS APP ============
const app = express();
const PORT = process.env.PORT || 3000;

// ============ MIDDLEWARE SETUP (CRITICAL ORDER!) ============
// 1. Body parsers FIRST
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Cookie parser BEFORE session
app.use(cookieParser());

// 3. Session middleware (MUST be before routes)
app.use(session({
    secret: process.env.SESSION_SECRET || 'portfolio_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' // HTTPS in production
    }
}));

// 4. Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/downloads', express.static(path.join(__dirname, 'downloads')));

// ============ VIEW ENGINE SETUP (EJS) ============
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ============ HELPER FUNCTIONS FOR EJS ============
// Helper function to format dates
function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString + '-01');
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch (error) {
        return dateString;
    }
}

// Make it available in EJS templates
app.locals.formatDate = formatDate;

// Helper to include template CSS
app.locals.includeTemplateCSS = function(template) {
    // Return CSS based on template
    const cssMap = {
        'simple-pro': `
.simple-pro .portfolio-header {
    text-align: center;
    margin-bottom: 30px;
}
.simple-pro h1 {
    color: #2d3748;
    font-size: 36px;
}
.simple-pro h2 {
    color: #667eea;
    font-size: 24px;
}
.simple-pro .contact-info {
    display: flex;
    justify-content: center;
    gap: 20px;
    flex-wrap: wrap;
    margin-top: 15px;
}
.simple-pro .section {
    margin-bottom: 30px;
}
.simple-pro .section h3 {
    color: #2d3748;
    border-bottom: 2px solid #667eea;
    padding-bottom: 8px;
    margin-bottom: 20px;
}
        `,
        'modern-designer': `
.modern-designer {
    font-family: 'Helvetica Neue', Arial, sans-serif;
}
.modern-designer .portfolio-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px;
    border-radius: 10px;
    text-align: center;
}
.modern-designer h1 {
    font-size: 42px;
    font-weight: 300;
    margin-bottom: 10px;
}
.modern-designer h2 {
    font-size: 22px;
    font-weight: 300;
    opacity: 0.9;
}
        `,
        'corporate-resume': `
.corporate-resume {
    font-family: 'Georgia', 'Times New Roman', serif;
}
.corporate-resume .portfolio-header {
    border-bottom: 2px solid #2d3748;
    padding-bottom: 20px;
    margin-bottom: 30px;
}
.corporate-resume h1 {
    color: #2d3748;
    font-size: 32px;
    margin-bottom: 5px;
}
.corporate-resume h2 {
    color: #4a5568;
    font-size: 20px;
    font-weight: normal;
}
        `
    };
    return cssMap[template] || cssMap['simple-pro'];
};

// ============ USE AUTH ROUTES (AFTER SESSION!) ============
app.use('/', authRoutes);

// ============ BASIC ROUTES ============

// Home route
app.get('/', (req, res) => {
    if (req.session && req.session.user) {
        return res.redirect('/templates');
    }
    res.send(`
        <h1>✅ Portfolio Builder Server is Running!</h1>
        <p><strong>Session Test:</strong> ${req.session ? 'Session OK' : 'Session ERROR'}</p>
        <p><strong>Port:</strong> ${PORT}</p>
        <hr>
        <a href="/login">Login</a> | 
        <a href="/register">Register</a> |
        <a href="/test-session">Test Session</a>
    `);
});

// Test session route
app.get('/test-session', (req, res) => {
    if (!req.session.views) {
        req.session.views = 1;
    } else {
        req.session.views++;
    }
    
    res.send(`
        <h1>Session Test</h1>
        <p>Session ID: ${req.session.id}</p>
        <p>Page views: ${req.session.views}</p>
        <p>Session works: ${req.session ? 'YES' : 'NO'}</p>
        <a href="/">Home</a>
    `);
});

// Login page
app.get('/login', (req, res) => {
    if (req.session && req.session.user) {
        return res.redirect('/templates');
    }
    res.sendFile(path.join(__dirname, 'modules/1_user_authentication/login/login.html'));
});

// Register page
app.get('/register', (req, res) => {
    if (req.session && req.session.user) {
        return res.redirect('/templates');
    }
    res.sendFile(path.join(__dirname, 'modules/1_user_authentication/registration/register.html'));
});

// Dashboard (protected)
app.get('/dashboard', (req, res) => {
    if (!req.session || !req.session.user) {
        return res.redirect('/login');
    }
    
    // Check if user has selected a template
    if (!req.session.selectedTemplate) {
        // Redirect to templates page if no template selected
        return res.redirect('/templates');
    }
    
    // Render dashboard EJS template
    res.render('dashboard', {
        user: req.session.user,
        template: req.session.selectedTemplate || 'No template selected',
        title: 'Dashboard | Portfolio Builder Pro'
    });
});

// Templates page
app.get('/templates', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.render('templates', { 
        user: req.session.user,
        title: 'Choose Template | Portfolio Builder Pro'
    });
});

// Template selection API
app.post('/api/select-template', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const { templateId } = req.body;
    
    // Store selected template in session
    req.session.selectedTemplate = templateId;
    
    res.json({ 
        success: true, 
        message: `Template ${templateId} selected successfully`,
        redirect: '/dashboard'  // Redirect to dashboard after selection
    });
});

// Portfolio Builder page
app.get('/portfolio/builder', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    
    if (!req.session.selectedTemplate) {
        return res.redirect('/templates');
    }
    
    // Load the appropriate builder based on selected template
    res.render('portfolio-builder', {
        user: req.session.user,
        template: req.session.selectedTemplate,
        title: 'Build Your Portfolio | Portfolio Builder Pro'
    });
});

// API to save portfolio data
app.post('/api/save-portfolio', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const portfolioData = req.body;
    
    // In a real app, you'd save this to database
    req.session.portfolioData = portfolioData;
    
    res.json({
        success: true,
        message: 'Portfolio saved successfully',
        redirect: '/portfolio/preview'
    });
});

// Portfolio Preview page
app.get('/portfolio/preview', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    
    if (!req.session.portfolioData) {
        return res.redirect('/portfolio/builder');
    }
    
    res.render('portfolio-preview', {
        user: req.session.user,
        portfolio: req.session.portfolioData,
        template: req.session.selectedTemplate,
        title: 'Portfolio Preview | Portfolio Builder Pro'
    });
});

// Download Portfolio page
app.get('/portfolio/download', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    
    if (!req.session.portfolioData) {
        return res.redirect('/portfolio/builder');
    }
    
    // Get list of generated PDFs for this user
    const downloadsDir = path.join(__dirname, 'downloads');
    let recentFiles = [];
    
    if (fs.existsSync(downloadsDir)) {
        const files = fs.readdirSync(downloadsDir);
        recentFiles = files
            .filter(file => file.includes(req.session.user.full_name?.replace(/\s+/g, '_') || 'user'))
            .map(file => ({
                name: file,
                path: `/downloads/${file}`,
                size: fs.statSync(path.join(downloadsDir, file)).size,
                date: fs.statSync(path.join(downloadsDir, file)).mtime
            }))
            .sort((a, b) => b.date - a.date) // Most recent first
            .slice(0, 10); // Last 10 files
    }
    
    res.render('portfolio-download', {
        user: req.session.user,
        portfolio: req.session.portfolioData,
        template: req.session.selectedTemplate,
        recentFiles: recentFiles,
        title: 'Download Portfolio | Portfolio Builder Pro'
    });
});

// API to generate PDF (for AJAX calls)


// API to generate PDF (for AJAX calls)
app.post('/api/generate-pdf', async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    try {
        const timestamp = Date.now();
        const fileName = `portfolio_${req.session.user.full_name?.replace(/\s+/g, '_') || 'user'}_${timestamp}.pdf`;
        const downloadsDir = path.join(__dirname, 'downloads');
        const filePath = path.join(downloadsDir, fileName);
        
        // Create downloads directory if it doesn't exist
        if (!fs.existsSync(downloadsDir)) {
            fs.mkdirSync(downloadsDir, { recursive: true });
        }
        
        // Create a real PDF document
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        
        doc.pipe(stream);
        
        // Add content to PDF
        doc.fontSize(25).text('Portfolio Document', { align: 'center' });
        doc.moveDown();
        
        doc.fontSize(18).text(`Name: ${req.session.user.full_name || 'User'}`);
        doc.fontSize(18).text(`Email: ${req.session.user.email || 'No email'}`);
        doc.fontSize(18).text(`Template: ${req.session.selectedTemplate || 'No template'}`);
        doc.fontSize(18).text(`Generated: ${new Date().toLocaleString()}`);
        doc.moveDown();
        
        // Add portfolio data
        if (req.session.portfolioData) {
            doc.fontSize(16).text('Portfolio Content:', { underline: true });
            doc.moveDown(0.5);
            
            // Add sections based on portfolio data
            const portfolio = req.session.portfolioData;
            
            if (portfolio.professionalSummary) {
                doc.fontSize(14).text('Professional Summary:');
                doc.fontSize(12).text(portfolio.professionalSummary || 'Not provided');
                doc.moveDown();
            }
            
            if (portfolio.experience && portfolio.experience.length > 0) {
                doc.fontSize(14).text('Experience:');
                portfolio.experience.forEach(exp => {
                    doc.fontSize(12).text(`• ${exp.jobTitle || ''} at ${exp.company || ''}`);
                });
                doc.moveDown();
            }
            
            if (portfolio.education && portfolio.education.length > 0) {
                doc.fontSize(14).text('Education:');
                portfolio.education.forEach(edu => {
                    doc.fontSize(12).text(`• ${edu.degree || ''} - ${edu.institution || ''}`);
                });
            }
        }
        
        doc.moveDown();
        doc.fontSize(10).text('Generated by Portfolio Builder Pro', { align: 'center' });
        
        // Finalize PDF
        doc.end();
        
        // Wait for PDF to be written
        await new Promise((resolve, reject) => {
            stream.on('finish', resolve);
            stream.on('error', reject);
        });
        
        console.log(`PDF generated: ${fileName}`);
        
        res.json({
            success: true,
            message: 'PDF generated successfully',
            downloadUrl: `/download/${fileName}`,
            fileName: fileName,
            timestamp: timestamp
        });
        
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate PDF'
        });
    }
});

// Download PDF file directly
app.get('/download/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'downloads', filename);
    
    console.log(`Download request for: ${filename}`);
    console.log(`File path: ${filePath}`);
    
    // Check if file exists
    if (fs.existsSync(filePath)) {
        // Set headers for file download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Length', fs.statSync(filePath).size);
        
        // Send the file
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);
        
        fileStream.on('error', (err) => {
            console.error('File stream error:', err);
            res.status(500).send('Error reading file');
        });
        
        console.log(`File sent: ${filename}`);
    } else {
        console.log(`File not found: ${filename}`);
        res.status(404).send('File not found');
    }
});

// Test download route
app.get('/test-download', (req, res) => {
    const downloadsDir = path.join(__dirname, 'downloads');
    
    if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir, { recursive: true });
    }
    
    // Create a test file
    const testFile = path.join(downloadsDir, 'test_download.pdf');
    fs.writeFileSync(testFile, 'This is a test PDF file for download testing.');
    
    res.send(`
        <h1>Download Test</h1>
        <p>Test file created: test_download.pdf</p>
        <a href="/download/test_download.pdf" download>Download Test File</a>
        <br><br>
        <a href="/">Home</a>
    `);
});

// ============ ERROR HANDLERS ============

// 404 Error
app.use((req, res) => {
    res.status(404).send('<h1>404 - Page Not Found</h1>');
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('🔥 Server Error:', err);
    res.status(500).send(`
        <h1>500 - Server Error</h1>
        <pre>${err.message}</pre>
        <a href="/">Home</a>
    `);
});

// ============ DATABASE & SERVER START ============

async function startServer() {
    try {
        // Test database
        const dbConnected = await db.testConnection();
        if (!dbConnected) {
            throw new Error('Database connection failed');
        }
        
        // Create downloads directory if it doesn't exist
        const downloadsDir = path.join(__dirname, 'downloads');
        if (!fs.existsSync(downloadsDir)) {
            fs.mkdirSync(downloadsDir, { recursive: true });
            console.log(`✅ Created downloads directory: ${downloadsDir}`);
        }
        
        // Start server
        app.listen(PORT, () => {
            console.log(`
🚀 Server started on http://localhost:${PORT}
✅ Database: Connected
🔐 Session: Enabled
📁 Static files: ${path.join(__dirname, 'public')}
📥 Downloads: ${downloadsDir}
⏰ Time: ${new Date().toLocaleString()}

📄 Test Routes:
   - Home: http://localhost:${PORT}
   - Test Download: http://localhost:${PORT}/test-download
   - Session Test: http://localhost:${PORT}/test-session
            `);
        });
        
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

startServer();