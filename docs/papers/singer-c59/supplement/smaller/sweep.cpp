// Exact per-size prefix counts for all nonzero projections up to sign.
// Compile with a C++20 compiler. See smaller_orders.md for inputs and replay.
#include <algorithm>
#include <array>
#include <bit>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

using U = std::uint64_t;
template<int N, int K, int W>
struct Search {
    using Bits = std::array<U, W>;
    std::array<bool, N> bad{};
    std::array<Bits,N> later{};
    std::array<Bits,K> due{};
    std::array<int,K> last{};
    std::array<U,K> counts{};
    int depth = K;

    // i shifts already selected. A bit is live iff the shift is later
    // and compatible with every selection. Apply due[i] only to this turn.
    template<int i> void visit(const Bits &live, int start) {
        for (int w=start; w<=last[i]; ++w) {
            U b = live[w] & due[i][w];
            if (!b) continue;
            counts[i] += std::popcount(b);
            if constexpr (i+1<K) {
                if (i+1>=depth) continue;
                while (b) {
                    const int j = 64*w+std::countr_zero(b);
                    b &= b-1;
                    Bits child;
                    for (int t=0; t<W; ++t) child[t] = live[t] & later[j][t];
                    visit<i+1>(child,w);
                }
            }
        }
    }

    void run(int q, const std::vector<int> &C, int m) {
        for (int x:C) for (int y:C) bad[(N+x-y)%N] = true;
        int L = 0;
        std::vector<std::pair<int,int>> order;
        for (int x=1; x<N; ++x) {
            int p = m*x%N;
            if (bad[x]) L += std::min(p,N-p);
            else if (K*p <= N*(K-1)) order.emplace_back(p,x);
        }
        std::sort(order.begin(),order.end());
        int n = int(order.size());
        if (n>W*64) throw std::logic_error("bit mask too short");
        Bits root{};
        for (int j=0; j<n; ++j) {
            int w = j/64;
            U bit = U{1} << (j%64);
            root[w] |= bit;
            for (int i=0; i<j; ++i)
                if (!bad[(N+order[j].second-order[i].second)%N]) later[i][w] |= bit;
            for (int i=1; i<K; ++i)
                if (K*order[j].first <= N*i) { due[i][w] |= bit; last[i]=w; }
        }
        // A complete shallow tree gives an unconditional lower bound on
        // the full count. Extend it until the comparison is settled.
        U total;
        for (depth = q==17 ? K : 4; ; ++depth) {
            counts.fill(0);
            counts[0] = 1;
            visit<1>(root,0);
            total = std::accumulate(counts.begin(),counts.end(),U{0});
            if (total >= 2000000 || depth==K) break;
        }
        std::cout << q << ',' << m << ',' << std::gcd(m,N) << ',' << L << ','
                  << depth << ',' << total << ',' << (depth==K ? "exact" : "lower");
        for (int i=0; i<K; ++i) {
            std::cout << ',';
            if (i<depth) std::cout << counts[i];
        }
        std::cout << std::endl;
    }
};

int main(int argc, char **argv) {
    if (argc<2 || argc>4) return 1;
    int q = std::stoi(argv[1]);
    if (q!=17 && q!=41) return 1;
    int N = q*(q+1)/3, K = q==17 ? 15 : 21;
    int lo = argc>2 ? std::stoi(argv[2]) : 1;
    int hi = argc>3 ? std::stoi(argv[3]) : N/2;
    if (lo<1 || lo>hi || hi>N/2) return 1;
    std::cout << "q,m,gcd,L,through_size,prefixes,status";
    for (int i=1; i<=K; ++i) std::cout << ",size" << i;
    std::cout << std::endl;
    for (int m=lo; m<=hi; ++m) {
        if (q==17)
            Search<102,15,2>{}.run(q,{0,22,65,75,95,100},m);
        else
            Search<574,21,7>{}.run(q,{0,85,87,118,228,242,284,353,390,429,492,507,547,554},m);
    }
}
