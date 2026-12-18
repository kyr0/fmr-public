// Compare the full k=25 tree sizes with twice the incumbent of 35,967,460.
// No gaps are removed. A cutoff records a lower bound, even at equality.
#include <algorithm>
#include <bit>
#include <cstdint>
#include <iostream>
#include <string>
#include <utility>

using U = std::uint64_t;
constexpr int N = 1180, K = 25;
constexpr int C[] = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
                     643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154};
constexpr int T = 16;
constexpr U limit = 71934921;

struct alignas(64) Bits { U a[T]{}; };
Bits edges[N], due[K];
U count = 0;

// The parent contains depth shifts. Every set bit in live can follow all
// of them. Count children of this parent in batches of up to 64 per word.
// The deadline restricts the current expansion only, never the child rows.
template<int depth> bool expand(const Bits &live, int st, int *high) {
    for (int w = st; w <= high[depth]; w++) {
        U b = live.a[w] & due[depth].a[w];
        if (!b) continue;
        count += std::popcount(b);
        if (count >= limit) return false;
        if constexpr (depth < K-1) {
            while (b) {
                int j = 64*w + std::countr_zero(b);
                b &= b-1;
                Bits next;
                for (int u = 0; u < T; ++u) next.a[u] = live.a[u] & edges[j].a[u];
                if (!expand<depth+1>(next, w, high)) return false;
            }
        }
    }
    return true;
}

int main(int argc, char **argv) {
    bool bad[N] = {};
    for (auto x : C) for (auto y : C) bad[(N+x-y)%N] = true;
    for (int m = argc >= 2 ? std::stoi(argv[1]) : 1;
             m <= (argc >= 3 ? std::stoi(argv[2]) : N/2); ++m) {
        std::pair<int,int> v[N];
        int n = 0, high[K] = {};
        // Every non-root shift must clear the origin and the last deadline.
        for (int x = 1; x < N; ++x) {
            if (!bad[x] && K*(m*x%N) <= N*(K-1)) v[n++] = {m*x%N, x};
        }
        if (n > T*64) return 1;
        std::sort(v, v+n);
        Bits root;
        std::fill(due, due+K, Bits{});
        for (int i = 0; i < n; ++i) {
            root.a[i/64] |= U(1) << (i%64);
            edges[i] = {};
            for (int j = i+1; j < n; ++j) {
                if (!bad[(N+v[j].second-v[i].second)%N]) edges[i].a[j/64] |= U(1) << (j%64);
            }
            for (int d = 1; d < K; ++d) {
                if (K*v[i].first <= d*N) {
                    due[d].a[i/64] |= U(1) << (i%64);
                    high[d] = i/64;
                }
            }
        }
        count = 1;  // origin
        bool done = expand<1>(root, 0, high);
        std::cout << m << " " << std::min(count, limit) << " " << done << std::endl;
    }
}
