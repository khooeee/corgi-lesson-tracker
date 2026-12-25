import { execFile } from 'node:child_process';

/** Runs gog and answers with the JSON it prints. `input` goes to it unseen, while other programs can see `args`. */
export function runGog(gog: string, args: string[], input = ''): Promise<unknown> {
  return new Promise((resolve, reject) => {
    // It must never send, or wait for an answer nobody sees.
    const options = [...args, '--gmail-no-send', '--no-input', '--json'];
    const child = execFile(gog, options, { timeout: 60_000 }, (error, stdout, stderr) => {
      if (error) {
        const reason = stderr.trim().split('\n')[0] || (error.killed ? 'It took too long.' : 'It stopped.');
        reject(new Error(reason, { cause: error }));
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch (problem) {
        reject(problem);
      }
    });
    // When gog stops before reading, its own error above says why.
    child.stdin?.on('error', () => {});
    child.stdin?.end(input);
  });
}
