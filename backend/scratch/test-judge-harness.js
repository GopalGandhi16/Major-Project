const code = `
import java.util.*;

class Solution {
    public int maxWeightCell(int N, int[] edges) {
        int[] weights = new int[N];
        for (int i = 0; i < N; i++) {
            if (edges[i] != -1) {
                weights[edges[i]] += i;
            }
        }
        int maxWeight = -1;
        int maxNode = -1;
        for (int i = 0; i < N; i++) {
            if (weights[i] >= maxWeight && weights[i] > 0) {
                maxWeight = weights[i];
                maxNode = i;
            }
        }
        return maxNode;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int N = sc.nextInt();
        int[] edges = new int[N];
        for (int i = 0; i < N; i++) {
            edges[i] = sc.nextInt();
        }
        Solution sol = new Solution();
        System.out.println(sol.maxWeightCell(N, edges));
    }
}
`;

async function test() {
  const res = await fetch('https://ce.judge0.com/submissions?wait=true', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language_id: 91,
      source_code: code,
      stdin: '4\n2 0 -1 2\n'
    })
  });
  const data = await res.json();
  console.log('Result status:', data.status);
  console.log('stdout:', JSON.stringify(data.stdout));
  console.log('stderr:', data.stderr);
  console.log('compile_output:', data.compile_output);
}

test();
