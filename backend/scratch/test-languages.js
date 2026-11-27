async function testPython() {
  const res = await fetch('https://ce.judge0.com/submissions?wait=true', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language_id: 92,
      source_code: 'import sys\nname = sys.stdin.read().strip()\nprint(f"Hello {name}")',
      stdin: 'World'
    })
  });
  const data = await res.json();
  console.log('Python Result:', data.status, 'stdout:', JSON.stringify(data.stdout));
}

testPython();
