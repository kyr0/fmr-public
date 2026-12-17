// Enumerate C59 packings in projection order. C++20, single threaded.
#include <algorithm>
#include <array>
#include <bit>
#include <bitset>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <utility>
#include <stdexcept>

namespace {
constexpr int N = 1180, M = 295, max_k = 25;
constexpr std::array marks{0,52,141,247,301,323,351,384,434,485,
                           643,670,730,839,861,896,932,1048,1072,1154};
constexpr int project(int x) { return 11*x % M; }

using Word = std::uint64_t;
constexpr int words = (N+63)/64;
using Mask = std::array<Word,words>;

std::array<int,N> shift;
std::array<Mask,N> later;
std::array<Mask,max_k+1> candidates;
std::array<int,max_k> path;
std::array<Word,max_k+1> count;

void prepare() {
    // All four preimages of each projection value are consecutive in this order.
    static_assert(N == 4*M && std::gcd(11,M) == 1);
    std::iota(shift.begin(), shift.end(), 0);
    std::sort(shift.begin(), shift.end(), [](int a, int b) {
        return std::pair{project(a),a} < std::pair{project(b),b};
    });
    // Check literal occupancy, independently of any table of differences.
    if (shift[0] != 0) throw std::logic_error("origin");
    std::array<std::bitset<N>, N> tiles;
    for (int i=0; i<N; ++i) {
        if (project(shift[i]) != i/4) throw std::logic_error("rank");
        for (int c : marks)
            tiles[i].set((shift[i] + c) % N);
        if (tiles[i].count() != 20) throw std::logic_error("tile size");
    }
    for (int i=0; i<N; ++i)
        for (int j=i+1; j<N; ++j)
            if ((tiles[i] & tiles[j]).none())
                later[i][j/64] |= Word{1} << (j%64);
}

// path[0..d) is fixed. candidates[d] above and including limb first is
// the intersection of later[i] for the chosen ranks i. Earlier limbs are
// skipped because every remaining rank is greater than the last choice.
template<int K>
void visit(int d, int first) {
    ++count[d];
    if (d == 24 || d == K) {
        std::cout << "path " << K;
        for (int i=0; i<d; ++i) std::cout << ' ' << path[i];
        std::cout << '\n';
        if (d == K) return;
    }
    const int limit = 4*(M*d/K + 1);  // exclusive rank after the last allowed group
    for (int b=first; 64*b<limit; ++b) {
        for (Word w=candidates[d][b]; w; w &= w-1) {
            const int r = 64*b + std::countr_zero(w);
            if (r >= limit) return;
            path[d] = shift[r];
            // Retain every future projection, including values above this limit.
            for (int j=b; j<words; ++j)
                candidates[d+1][j] = candidates[d][j] & later[r][j];
            visit<K>(d+1,b);
        }
    }
}

template<int K>
void search() {
    count.fill(0);
    path[0] = shift[0];
    candidates[1] = later[0];
    visit<K>(1,0);
    std::cout << "counts " << K;
    for (int i=1; i<=K; ++i) std::cout << ' ' << count[i];
    std::cout << '\n';
}
}

int main() {
    prepare();
    search<25>();
    search<24>();
}
