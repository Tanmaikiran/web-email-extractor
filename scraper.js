const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

const app = express();

// IMPORTANT FIX FOR DEPLOYMENT
const PORT = process.env.PORT || 3000;

const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

app.get('/scrape', async (req, res) => {
    const url = req.query.url;

    if (!url) {
        return res.json({
            error: "Provide URL like /scrape?url=example.com or test.html"
        });
    }

    try {
        let html;

        // CASE 1: local HTML file
        if (url.endsWith('.html')) {
            html = fs.readFileSync(url, 'utf-8');
        } 
        // CASE 2: live website
        else {
            const finalUrl = url.startsWith('http') ? url : `https://${url}`;

            const response = await axios.get(finalUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0'
                }
            });

            html = response.data;
        }

        const $ = cheerio.load(html);

        // clean unwanted tags
        $('script, style, noscript').remove();

        const textContent =
            $('body').text() +
            ' ' +
            $('a')
                .map((i, el) => $(el).attr('href'))
                .get()
                .join(' ');

        const matches = textContent.match(emailRegex) || [];
        const uniqueEmails = [...new Set(matches)];

        return res.json({
            total: uniqueEmails.length,
            emails: uniqueEmails
        });

    } catch (error) {
        return res.json({
            error: "Failed to scrape website or file not accessible"
        });
    }
});

// start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});