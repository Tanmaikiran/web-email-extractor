const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

const app = express();
const PORT = 3000;

const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

app.get('/scrape', async (req, res) => {
    const url = req.query.url;

    if (!url) {
        return res.json({ error: "Provide URL like /scrape?url=example.com OR test.html" });
    }

    try {
        let html;

        // If local file
        if (url.endsWith('.html')) {
            html = fs.readFileSync(url, 'utf-8');
        } else {
            const finalUrl = url.startsWith('http') ? url : `https://${url}`;
            const response = await axios.get(finalUrl, {
                headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            html = response.data;
        }

        const $ = cheerio.load(html);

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

        res.json({
            total: uniqueEmails.length,
            emails: uniqueEmails
        });

    } catch (error) {
        res.json({ error: "Failed to scrape input" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});