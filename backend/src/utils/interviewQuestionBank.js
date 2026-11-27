/**
 * Company-tailored question generator and bank for AI Mock Interviews.
 * Supports both real compiled coding challenges (with test cases & driver harnesses)
 * and structured theory / behavioral interview rounds.
 */

export const QUESTION_BANK = [
  // 1. JUSPAY - MAXIMUM WEIGHT NODE IN A DIRECTED GRAPH (CODING)
  {
    id: 'jp-dsa-1',
    company: 'Juspay',
    category: 'Technical DSA',
    questionType: 'coding',
    difficulty: 'Medium-Hard',
    title: 'Maximum Weight Node in a Directed Graph',
    prompt: `You are given a directed graph with N nodes numbered from 0 to N-1, where each node has at most one outgoing edge. The graph is represented by an array 'edges' where edges[i] is the target of node i (-1 if no outgoing edge).

The weight of a node is defined as the sum of all node indices that point directly to it.
Find the node with the maximum weight. If multiple nodes have the same maximum weight, return the one with the highest index. If no node has an incoming edge, return -1.

Example 1:
Input: N = 4, edges = [2, 0, -1, 2]
Output: 2
Explanation: Node 0 points to 2, Node 3 points to 2. Weight of Node 2 = 0 + 3 = 3.

Example 2:
Input: N = 5, edges = [1, 2, 3, 4, -1]
Output: 4
Explanation: Weight of node 4 is 3.

Constraints:
1 <= N <= 10^5
-1 <= edges[i] < N`,
    hints: [
      'Notice that you only need to calculate the in-degree sum for each node.',
      'An array of size N can accumulate the weights in a single pass O(N).',
      'Pay attention to the tie-breaking condition (highest node index).'
    ],
    sampleCodeTemplate: `import java.util.*;

class Solution {
    public int maxWeightCell(int N, int[] edges) {
        // Write your solution here
        return -1;
    }
}`,
    driverHarness: {
      java: `public class Main {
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
}`,
      python: `import sys
if __name__ == '__main__':
    data = sys.stdin.read().split()
    if data:
        n = int(data[0])
        edges = [int(x) for x in data[1:n+1]]
        sol = Solution() if 'Solution' in globals() else None
        if sol and hasattr(sol, 'maxWeightCell'):
            print(sol.maxWeightCell(n, edges))
        elif 'maxWeightCell' in globals():
            print(maxWeightCell(n, edges))`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int N;
    if (!(cin >> N)) return 0;
    vector<int> edges(N);
    for (int i = 0; i < N; i++) cin >> edges[i];
    Solution sol;
    cout << sol.maxWeightCell(N, edges) << endl;
    return 0;
}`
    },
    testCases: [
      { id: 1, input: '4\n2 0 -1 2\n', expectedOutput: '2', isHidden: false },
      { id: 2, input: '5\n1 2 3 4 -1\n', expectedOutput: '4', isHidden: false },
      { id: 3, input: '3\n-1 -1 -1\n', expectedOutput: '-1', isHidden: true },
      { id: 4, input: '6\n2 2 3 3 5 3\n', expectedOutput: '3', isHidden: true }
    ],
    modelAnswer: `Time Complexity: O(N)
Space Complexity: O(N)

We create an array 'weight' of size N initialized to 0. We iterate through the edges array from index i = 0 to N-1. If edges[i] != -1, we add i to weight[edges[i]].
After populating, we iterate through the weight array to find the maximum weight, breaking ties with the larger index.`
  },

  // 2. COGNIZANT - LONGEST SUBSTRING WITHOUT REPEATING CHARACTERS (CODING)
  {
    id: 'cts-dsa-1',
    company: 'Cognizant',
    category: 'Technical DSA',
    questionType: 'coding',
    difficulty: 'Medium',
    title: 'Find Longest Substring Without Repeating Characters',
    prompt: `Given a string s, find the length of the longest substring without repeating characters.

Example 1:
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.

Example 2:
Input: s = "bbbbb"
Output: 1
Explanation: The answer is "b", with the length of 1.

Example 3:
Input: s = "pwwkew"
Output: 3
Explanation: The answer is "wke", with the length of 3.

Constraints:
0 <= s.length <= 5 * 10^4
s consists of English letters, digits, symbols and spaces.`,
    hints: [
      'Use a sliding window approach with two pointers (left and right).',
      'Store the last seen index of each character in a Hash Map or integer array of size 256.'
    ],
    sampleCodeTemplate: `import java.util.*;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Write your solution here
        return 0;
    }
}`,
    driverHarness: {
      java: `public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";
        Solution sol = new Solution();
        System.out.println(sol.lengthOfLongestSubstring(s));
    }
}`,
      python: `import sys
if __name__ == '__main__':
    line = sys.stdin.read().strip()
    sol = Solution() if 'Solution' in globals() else None
    if sol and hasattr(sol, 'lengthOfLongestSubstring'):
        print(sol.lengthOfLongestSubstring(line))
    elif 'lengthOfLongestSubstring' in globals():
        print(lengthOfLongestSubstring(line))`,
      cpp: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s = "";
    getline(cin, s);
    Solution sol;
    cout << sol.lengthOfLongestSubstring(s) << endl;
    return 0;
}`
    },
    testCases: [
      { id: 1, input: 'abcabcbb\n', expectedOutput: '3', isHidden: false },
      { id: 2, input: 'bbbbb\n', expectedOutput: '1', isHidden: false },
      { id: 3, input: 'pwwkew\n', expectedOutput: '3', isHidden: false },
      { id: 4, input: 'au\n', expectedOutput: '2', isHidden: true },
      { id: 5, input: 'dvdf\n', expectedOutput: '3', isHidden: true }
    ],
    modelAnswer: `Time Complexity: O(N)
Space Complexity: O(min(M, N)) where M is character set size.

Use a sliding window. As right pointer traverses, if s[right] exists in map at index >= left, update left = map.get(s[right]) + 1.
Update map with current character index and record max length: Math.max(maxLength, right - left + 1).`
  },

  // 3. NUTANIX - SUBARRAY SUM EQUALS K (CODING)
  {
    id: 'ntx-dsa-1',
    company: 'Nutanix',
    category: 'Technical DSA',
    questionType: 'coding',
    difficulty: 'Hard',
    title: 'Distributed Block Alignment: Subarray Sum Equals K',
    prompt: `Nutanix Acropolis Storage Cluster requires balancing continuous memory blocks.
Given an array of integers nums and an integer k, return the total number of continuous subarrays whose sum equals to k.

Example 1:
Input: nums = [1, 1, 1], k = 2
Output: 2

Example 2:
Input: nums = [1, 2, 3], k = 3
Output: 2

Constraints:
1 <= nums.length <= 2 * 10^4
-1000 <= nums[i] <= 1000
-10^7 <= k <= 10^7`,
    hints: [
      'Think about prefix sums: prefixSum[j] - prefixSum[i] = k.',
      'Use a Hash Map to store cumulative prefix sum frequencies for O(N) linear time lookup.'
    ],
    sampleCodeTemplate: `import java.util.*;

class Solution {
    public int subarraySum(int[] nums, int k) {
        // Write your solution here
        return 0;
    }
}`,
    driverHarness: {
      java: `public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int k = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        Solution sol = new Solution();
        System.out.println(sol.subarraySum(nums, k));
    }
}`,
      python: `import sys
if __name__ == '__main__':
    data = sys.stdin.read().split()
    if data:
        n, k = int(data[0]), int(data[1])
        nums = [int(x) for x in data[2:n+2]]
        sol = Solution() if 'Solution' in globals() else None
        if sol and hasattr(sol, 'subarraySum'):
            print(sol.subarraySum(nums, k))
        elif 'subarraySum' in globals():
            print(subarraySum(nums, k))`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    Solution sol;
    cout << sol.subarraySum(nums, k) << endl;
    return 0;
}`
    },
    testCases: [
      { id: 1, input: '3 2\n1 1 1\n', expectedOutput: '2', isHidden: false },
      { id: 2, input: '3 3\n1 2 3\n', expectedOutput: '2', isHidden: false },
      { id: 3, input: '4 0\n1 -1 0 0\n', expectedOutput: '4', isHidden: true },
      { id: 4, input: '5 5\n1 4 2 3 5\n', expectedOutput: '3', isHidden: true }
    ],
    modelAnswer: `Time Complexity: O(N)
Space Complexity: O(N)

Maintain a cumulative sum and a Hash Map mapping prefix sum -> frequency count.
At each index, check if (currentSum - k) exists in the map; if so, add its count to the result.`
  },

  // 4. SCHNEIDER ELECTRIC - VALID PARENTHESES TELEMETRY (CODING)
  {
    id: 'se-dsa-1',
    company: 'Schneider Electric',
    category: 'Technical DSA',
    questionType: 'coding',
    difficulty: 'Medium',
    title: 'Industrial Telemetry: Valid Bracket Stream Verification',
    prompt: `Schneider Electric smart industrial sensor packets must adhere to nested protocol formatting.
Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string packet is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Example 1:
Input: s = "()[]{}"
Output: true

Example 2:
Input: s = "(]"
Output: false

Constraints:
1 <= s.length <= 10^4
s consists of parentheses only '()[]{}'.`,
    hints: [
      'Use a Stack data structure (LIFO order).',
      'Push opening brackets onto the stack; on closing bracket, check whether the top of stack matches.'
    ],
    sampleCodeTemplate: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // Write your solution here
        return false;
    }
}`,
    driverHarness: {
      java: `public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";
        Solution sol = new Solution();
        System.out.println(sol.isValid(s));
    }
}`,
      python: `import sys
if __name__ == '__main__':
    line = sys.stdin.read().strip()
    sol = Solution() if 'Solution' in globals() else None
    if sol and hasattr(sol, 'isValid'):
        print(str(sol.isValid(line)).lower())
    elif 'isValid' in globals():
        print(str(isValid(line)).lower())`,
      cpp: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s;
    if (!(cin >> s)) return 0;
    Solution sol;
    cout << (sol.isValid(s) ? "true" : "false") << endl;
    return 0;
}`
    },
    testCases: [
      { id: 1, input: '()[]{}\n', expectedOutput: 'true', isHidden: false },
      { id: 2, input: '(]\n', expectedOutput: 'false', isHidden: false },
      { id: 3, input: '([)]\n', expectedOutput: 'false', isHidden: true },
      { id: 4, input: '{[]}\n', expectedOutput: 'true', isHidden: true }
    ],
    modelAnswer: `Time Complexity: O(N)
Space Complexity: O(N)

Iterate through string characters. Push open brackets into Deque/Stack. When matching closing bracket is observed, pop top.
If stack is empty or top does not match, return false. Finally, return stack.isEmpty().`
  },

  // 5. GENERAL / EPAM / TCS - TWO SUM (CODING)
  {
    id: 'gen-dsa-1',
    company: 'General',
    category: 'Technical DSA',
    questionType: 'coding',
    difficulty: 'Medium',
    title: 'Two Sum: Target Sum Pair Indices',
    prompt: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.
Assume each input would have exactly one solution, and you may not use the same element twice. Return the indices in sorted order separated by a space.

Example 1:
Input: nums = [2, 7, 11, 15], target = 9
Output: 0 1

Example 2:
Input: nums = [3, 2, 4], target = 6
Output: 1 2

Constraints:
2 <= nums.length <= 10^4
-10^9 <= nums[i] <= 10^9`,
    hints: [
      'Can you do this in a single pass O(N) using a Hash Map?',
      'Store each number and its index in the map as you iterate.'
    ],
    sampleCodeTemplate: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        return new int[]{};
    }
}`,
    driverHarness: {
      java: `public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int target = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        Solution sol = new Solution();
        int[] ans = sol.twoSum(nums, target);
        if (ans != null && ans.length >= 2) {
            System.out.println(Math.min(ans[0], ans[1]) + " " + Math.max(ans[0], ans[1]));
        }
    }
}`,
      python: `import sys
if __name__ == '__main__':
    data = sys.stdin.read().split()
    if data:
        n, target = int(data[0]), int(data[1])
        nums = [int(x) for x in data[2:n+2]]
        sol = Solution() if 'Solution' in globals() else None
        ans = sol.twoSum(nums, target) if sol else twoSum(nums, target)
        if ans:
            print(f"{min(ans[0], ans[1])} {max(ans[0], ans[1])}")`
    },
    testCases: [
      { id: 1, input: '4 9\n2 7 11 15\n', expectedOutput: '0 1', isHidden: false },
      { id: 2, input: '3 6\n3 2 4\n', expectedOutput: '1 2', isHidden: false },
      { id: 3, input: '2 6\n3 3\n', expectedOutput: '0 1', isHidden: true }
    ],
    modelAnswer: `Time Complexity: O(N)
Space Complexity: O(N)

Use a Hash Map mapping value -> index. For each number, check if target - num exists in the map.`
  },

  // 6. JUSPAY - HIGH-THROUGHPUT RATE LIMITER (SYSTEM DESIGN & CONCURRENCY)
  {
    id: 'jp-sys-1',
    company: 'Juspay',
    category: 'System Design & Concurrency',
    questionType: 'theory',
    difficulty: 'Hard',
    title: 'Design a High-Throughput Thread-Safe Rate Limiter',
    prompt: `Design a rate limiting mechanism in Java for a payment processing gateway that allows a maximum of R requests per window of T milliseconds per API client (identified by clientId).

Requirements:
1. Low latency: Checking whether a request is allowed should take under 1ms.
2. Thread safety: Hundreds of concurrent worker threads may invoke the limiter simultaneously.
3. Memory efficiency: Expire idle clients who haven't made requests in the past hour.

Explain your choice between Token Bucket, Leaky Bucket, and Sliding Window Log algorithms, and write the concurrency locking approach.`,
    hints: [
      'Consider using the Token Bucket algorithm for its O(1) time and space complexity per client.',
      'Use AtomicLong or ReentrantLock to avoid global locks that choke concurrency.',
      'ConcurrentHashMap can store client buckets efficiently.'
    ],
    sampleCodeTemplate: `public class TokenBucketRateLimiter {
    // Implement token bucket state and allowRequest(String clientId)
}`,
    modelAnswer: `Token Bucket is ideal because it allows burst handling while enforcing strict sustained rate with O(1) time and memory overhead.
Use ConcurrentHashMap<String, ClientBucket> with computeIfAbsent. Inside ClientBucket, use AtomicLong for tokens and timestamp or synchronized block with lazy refill calculations based on elapsedTime.`
  },

  // 7. JUSPAY / CORE CS - DEADLOCKS & BANKER'S ALGORITHM (THEORY)
  {
    id: 'jp-core-1',
    company: 'Juspay',
    category: 'Core CS & OS',
    questionType: 'theory',
    difficulty: 'Medium',
    title: 'Explain Deadlocks, Prevention Strategies, and the Banker\'s Algorithm',
    prompt: `1. What are the four necessary and sufficient Coffman conditions for a deadlock to occur?
2. Explain two real-world strategies for breaking one of these conditions in a multi-threaded banking application.
3. Differentiate between Deadlock Prevention, Deadlock Avoidance, and Deadlock Detection.`,
    hints: [
      'Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.',
      'Lock ordering (hierarchical locking) eliminates Circular Wait.',
      'Try-lock with timeout breaks Hold and Wait or No Preemption.'
    ],
    sampleCodeTemplate: `// Discuss Coffman conditions and demonstrate lock ordering code snippet`,
    modelAnswer: `The 4 Coffman conditions are:
1. Mutual Exclusion
2. Hold and Wait
3. No Preemption
4. Circular Wait

Breaking Circular Wait is the standard industrial approach: establish a global ordering on resource IDs. Alternatively, breaking Hold and Wait can be done using tryLock with timeouts.`
  },

  // 8. NUTANIX - LINUX PAGE CACHE & STORAGE (THEORY)
  {
    id: 'ntx-core-1',
    company: 'Nutanix',
    category: 'Core CS & OS',
    questionType: 'theory',
    difficulty: 'Medium-Hard',
    title: 'Linux Page Cache, Dirty Pages & Storage I/O Subsystem',
    prompt: `In an enterprise hyperconverged infrastructure:
1. Explain how the Linux kernel manages virtual memory using page tables, TLB, and page faults.
2. What are 'dirty pages', and how do the pdflush/flush kernel threads write them back to NVMe/SATA storage?
3. What is the difference between Direct I/O (O_DIRECT) and Buffered I/O? When would a hypervisor prefer O_DIRECT?`,
    hints: [
      'Relate page faults to demand paging and major vs minor faults.',
      'O_DIRECT bypasses the OS page cache to eliminate double-buffering in hypervisors.'
    ],
    sampleCodeTemplate: `// Explain virtual memory paging, dirty writeback, and O_DIRECT tradeoffs`,
    modelAnswer: `1. Virtual addresses are translated via MMU using hierarchical page tables cached by the TLB. Missing mapping triggers a page fault.
2. Dirty pages represent memory pages modified by write() but not yet persisted to disk.
3. Buffered I/O copies data from user space to kernel page cache. O_DIRECT transfers data straight between user buffer and block device.`
  },

  // 9. COGNIZANT - SQL JOINS & ACID TRANSACTIONS (THEORY)
  {
    id: 'cts-core-1',
    company: 'Cognizant',
    category: 'Core CS & OS',
    questionType: 'theory',
    difficulty: 'Medium',
    title: 'SQL Join Optimization & ACID Transaction Properties',
    prompt: `1. Write an SQL query to find the second highest salary from an Employee table without using the LIMIT / TOP keyword.
2. Differentiate between INNER JOIN, LEFT OUTER JOIN, and FULL OUTER JOIN with practical examples.
3. Explain ACID properties with a concrete example of a banking debit and credit transaction.`,
    hints: [
      'Use MAX(salary) WHERE salary < (SELECT MAX(salary) FROM Employee).',
      'ACID: Atomicity (all or nothing), Consistency (valid state transitions), Isolation (concurrent safety), Durability (persisted on disk).'
    ],
    sampleCodeTemplate: `/* Write SQL queries and ACID explanations */`,
    modelAnswer: `1. Second highest salary:
SELECT MAX(salary) AS SecondHighestSalary
FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee);

2. Joins:
- INNER JOIN: Returns rows where keys match in both tables.
- LEFT JOIN: Returns all rows from left table, plus matched rows from right.
- FULL JOIN: Returns all rows when match exists in either left or right table.

3. ACID: Atomicity, Consistency, Isolation, Durability.`
  },

  // 10. GENERAL - BEHAVIORAL BLOCKER (THEORY)
  {
    id: 'gen-beh-1',
    company: 'General',
    category: 'Behavioral & Leadership',
    questionType: 'theory',
    difficulty: 'Medium',
    title: 'STAR Method: Overcoming a Critical Technical Blocker Under Deadline',
    prompt: `Describe a situation where a software project you were working on hit a severe, unexpected technical roadblock close to a critical deadline.

Structure your answer using the STAR methodology:
- Situation: Context, project scope, team role.
- Task: The exact goal and the blocker encountered.
- Action: The specific engineering decisions, debugging steps, and compromises you took.
- Result: The quantifiable outcome, lessons learned, and post-mortem improvements.`,
    hints: [
      'Focus on your personal actions rather than speaking solely about "we".',
      'Quantify the results (e.g. latency reduced by 40%, delivered 2 days ahead of deadline).',
      'Demonstrate ownership, structured triage, and composure under pressure.'
    ],
    sampleCodeTemplate: `Situation:
[Describe the project and setup]

Task:
[Describe your responsibility and the failure]

Action:
[Detail your debugging and technical solution]

Result:
[Quantifiable metrics and key takeaways]`,
    modelAnswer: `A strong STAR response clearly delineates:
1. Situation: e.g. Final semester capstone backend deployment failing under load testing.
2. Task: Identify why API response times spiked to 8 seconds at 500 concurrent connections.
3. Action: Profiled SQL queries using EXPLAIN ANALYZE; identified missing compound indices; added Redis caching.
4. Result: Reduced p99 latency from 8.2s to 120ms; system supported 1,200 concurrent requests.`
  },

  // 11. GENERAL - BEHAVIORAL DISAGREEMENT (THEORY)
  {
    id: 'gen-beh-2',
    company: 'General',
    category: 'Behavioral & Leadership',
    questionType: 'theory',
    difficulty: 'Medium',
    title: 'STAR Method: Handling Technical Disagreements in Engineering Teams',
    prompt: `Tell me about a time you had a strong technical disagreement with a team member or mentor regarding software architecture, technology stack, or code design.

How did you navigate the conversation, what data or prototypes did you use to substantiate your viewpoint, and what was the resolution?`,
    hints: [
      'Focus on keeping technical discussions objective, data-driven, and devoid of ego.',
      'Show that you are open to being proven wrong if empirical evidence points that way.',
      'Highlight active listening and team alignment.'
    ],
    sampleCodeTemplate: `Situation:
[Context of disagreement]

Task:
[The architecture or design choice in question]

Action:
[How you conducted benchmarks or structured the discussion]

Result:
[Resolution and team impact]`,
    modelAnswer: `A good answer emphasizes:
- Using objective benchmarks / POCs (Proof of Concepts) rather than subjective debates.
- Committing fully to the agreed decision (Disagree and Commit).
- Maintaining strong professional respect and prioritizing user/business outcomes.`
  }
];

/**
 * Generate a personalized list of mock interview questions for any company and role.
 */
export function generateInterviewQuestions({
  company = 'Juspay',
  role = 'Software Engineer',
  interviewType = 'Technical DSA',
  difficulty = 'Medium-Hard',
  questionCount = 3,
}) {
  const normCompany = company.trim().toLowerCase();
  const count = Math.max(1, Math.min(5, parseInt(questionCount, 10) || 3));

  // 1. Gather exact company-matched questions
  const companySpecific = QUESTION_BANK.filter(
    (q) => q.company.toLowerCase() === normCompany
  );

  // 2. Gather type-matched questions
  const typeMatched = QUESTION_BANK.filter((q) => {
    if (interviewType.includes('Behavioral') || interviewType.includes('Culture')) {
      return q.category.includes('Behavioral');
    }
    if (interviewType.includes('System Design') || interviewType.includes('Concurrency')) {
      return q.category.includes('System') || q.category.includes('Concurrency');
    }
    if (interviewType.includes('Core CS') || interviewType.includes('OS')) {
      return q.category.includes('Core') || q.category.includes('OS');
    }
    return q.category.includes('DSA') || q.category.includes('Technical');
  });

  const selectedQuestions = [];
  const seenIds = new Set();

  // Add matching company questions first
  for (const q of companySpecific) {
    if (selectedQuestions.length >= count) break;
    if (!seenIds.has(q.id)) {
      selectedQuestions.push(adaptQuestion(q, company, role));
      seenIds.add(q.id);
    }
  }

  // Add type matched questions
  for (const q of typeMatched) {
    if (selectedQuestions.length >= count) break;
    if (!seenIds.has(q.id)) {
      selectedQuestions.push(adaptQuestion(q, company, role));
      seenIds.add(q.id);
    }
  }

  // Fallback to any questions in bank if still short
  for (const q of QUESTION_BANK) {
    if (selectedQuestions.length >= count) break;
    if (!seenIds.has(q.id)) {
      selectedQuestions.push(adaptQuestion(q, company, role));
      seenIds.add(q.id);
    }
  }

  return selectedQuestions.slice(0, count);
}

function adaptQuestion(question, company, role) {
  return {
    questionId: question.id,
    title: question.title,
    category: question.category,
    questionType: question.questionType || (question.category.includes('DSA') ? 'coding' : 'theory'),
    difficulty: question.difficulty,
    prompt: question.prompt.replace(/Nutanix|Juspay|Cognizant|Schneider Electric/g, company),
    sampleCodeTemplate: question.sampleCodeTemplate,
    driverHarness: question.driverHarness || null,
    testCases: (question.testCases || []).map(tc => ({
      id: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      isHidden: Boolean(tc.isHidden)
    })),
    hints: [...(question.hints || [])],
    modelAnswer: question.modelAnswer,
  };
}
