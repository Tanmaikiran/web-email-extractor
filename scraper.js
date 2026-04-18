const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

// email pattern
const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

async function scrapeEmails(input) {
    try {
        let html;

        // check if input is URL or local file
        if (input.startsWith('http')) {
            const response = await axios.get(input, {
                headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            html = response.data;
        } else {
            // read local file
            html = fs.readFileSync(input, 'utf-8');
        }

        const $ = cheerio.load(html);

        // remove unwanted tags
        $('script, style, noscript').remove();

        // collect text + links
        const textContent =
            $('body').text() +
            ' ' +
            $('a')
                .map((i, el) => $(el).attr('href'))
                .get()
                .join(' ');

        const matches = textContent.match(emailRegex) || [];
        const uniqueEmails = [...new Set(matches)];

        if (uniqueEmails.length > 0) {
            console.log("Emails found:");
            uniqueEmails.forEach(email => console.log(email));

            fs.writeFileSync('emails.txt', uniqueEmails.join('\n'));
            console.log("\nSaved to emails.txt");
        } else {
            console.log("No emails found.");
        }

    } catch (error) {
        console.log("Error occurred:");
        console.log(error.message);
    }
}

// input
const input = process.argv[2];

if (!input) {
    console.log("Usage: node scraper.js <URL or file>");
    process.exit(1);
}

const finalInput = input.startsWith('http')
    ? input
    : input;

scrapeEmails(finalInput);