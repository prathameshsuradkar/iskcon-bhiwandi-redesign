const fs = require('fs');
const readline = require('readline');

async function searchFile(filepath, patterns) {
  console.log(`Searching ${filepath} for patterns...`);
  const fileStream = fs.createReadStream(filepath, { encoding: 'utf8' });
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lineNum = 0;
  for await (const line of rl) {
    lineNum++;
    for (const pattern of patterns) {
      if (line.toLowerCase().includes(pattern.toLowerCase())) {
        console.log(`Line ${lineNum} (${pattern}): ${line.trim().substring(0, 200)}`);
      }
    }
  }
}

searchFile("c:\\Prathamesh\\VS\\Anti\\iskcon-bhiwandi-ultimate.html", ["mangla", "arti", "ticker", "time"]);
