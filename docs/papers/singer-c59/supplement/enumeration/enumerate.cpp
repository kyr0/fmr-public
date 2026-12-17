// Exhaustive C59 enumeration. Build with a C++20 compiler and -O3.
// The two full runs have no gap exclusions and no work limit.
#include <algorithm>
#include <array>
#include <bit>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <stdexcept>
#include <string_view>
#include <utility>
#include <vector>

using Word = std::uint64_t;
constexpr int N = 1180;
constexpr int words = (N + 63) / 64;
constexpr int tile[] = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
                        643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154};

struct Mask {
    Word bits[words]{};
    void add(int j) { bits[j / 64] |= Word{1} << (j % 64); }
};

using Gaps = std::vector<int>;
using Allowed = std::array<bool, N>;

Allowed permissions() {
    Allowed ok;
    ok.fill(true);
    for (int a : tile) for (int b : tile) ok[(a + N - b) % N] = false;
    return ok;
}

template<class T> void print(const T& xs) {
    std::cout << '[';
    bool comma = false;
    for (const auto& x : xs) {
        if (comma) std::cout << ',';
        std::cout << x;
        comma = true;
    }
    std::cout << ']';
}

struct Search {
    int k, m;
    std::array<int, N> shift{};
    std::array<Mask, N> later{};
    Mask due[25]{};
    int last_word[25]{};
    int path[25]{};
    Word visits = 0;
    std::vector<Word> levels;
    std::vector<Gaps> leaves;

    // Lexicographic order on (projection, shift) includes equal projections.
    Search(int target, int multiplier, const Gaps& ban = {})
        : k(target), m(multiplier), levels(k) {
        auto ok = permissions();
        for (int d : ban) ok[d] = ok[N-d] = false;
        std::iota(shift.begin(), shift.end(), 0);
        auto key = [this](int x) { return std::pair{m*x % N, x}; };
        std::sort(shift.begin(), shift.end(), [&](int a, int b) { return key(a) < key(b); });
        if (shift[0] != 0) throw std::logic_error("origin");
        for (int i = 0; i < N; ++i) {
            for (int j = i + 1; j < N; ++j) {
                if (ok[(shift[j] + N - shift[i]) % N]) later[i].add(j);
            }
        }
        for (int i = 1; i < k; ++i) {
            for (int j = 0; j < N; ++j) {
                if (k * key(shift[j]).first <= N * i) {
                    due[i].add(j);
                    last_word[i] = j / 64;
                }
            }
        }
    }

    // At depth i the path has i+1 shifts. live is the intersection of
    // later[r] over all chosen ranks r. live has no bits below last.
    // The limit check is compiled out of the unrestricted search.
    template<Word limit = 0>
    bool visit(int i, int last, const Mask& live) {
        if constexpr (limit > 0) if (visits == limit) return false;
        ++visits;
        ++levels[i];
        path[i] = shift[last];
        if constexpr (limit == 0) {
            if (i == 23) leaves.emplace_back(path, path + i + 1);
        }
        if (i == k - 1) return true;
        for (int w = last / 64; w <= last_word[i+1]; ++w) {
            Word choices = live.bits[w] & due[i+1].bits[w];
            while (choices) {
                int j = 64*w + std::countr_zero(choices);
                choices &= choices - 1;
                Mask next;
                for (int u = w; u < words; ++u) next.bits[u] = live.bits[u] & later[j].bits[u];
                if (!visit<limit>(i + 1, j, next)) return false;
            }
        }
        return true;
    }

    void exact() {
        visit(0, 0, later[0]);
        std::cout << "{\"k\":" << k << ",\"m\":" << m << ",\"nodes\":" << visits << ",\"levels\":";
        print(levels);
        std::cout << ",\"paths24\":[";
        for (std::size_t i = 0; i < leaves.size(); ++i) {
            if (i) std::cout << ',';
            print(leaves[i]);
        }
        std::cout << "]}\n";
    }
};

// A separate, bounded reconstruction of projection selection. All 590
// multipliers are tested, including those with many ties. No result from this
// screen supplies an assumption, bound or bit to either exact run.
void screen() {
    constexpr Word limit = 32000;
    auto ok = permissions();
    Gaps gaps;
    for (int d = 1; d <= N/2; ++d) if (ok[d]) gaps.push_back(d);
    int truncated = 0;
    for (int m = 1; m <= N/2; ++m) {
        auto key = [m](int d) {
            int p = m*d % N;
            return std::pair{std::min(p, N-p), d};
        };
        std::sort(gaps.begin(), gaps.end(), [&](int a, int b) { return key(a) < key(b); });
        Gaps labels(gaps.begin(), gaps.begin()+16);
        Search test(25, m, labels);
        if (!test.visit<limit>(0, 0, test.later[0])) {
            ++truncated;
            continue;
        }
        std::cout << "{\"m\":" << m << ",\"labels\":";
        print(labels);
        std::cout << ",\"levels\":";
        print(test.levels);
        std::cout << "}\n";
    }
    std::cout << "{\"screened\":" << N/2 << ",\"truncated\":" << truncated
              << ",\"limit\":" << limit << "}\n";
}

// Optional sensitivity test. Truncation does not establish a packing result.
void comparisons() {
    constexpr Word limit = 35967460;
    for (int m : {1,11,22,33,43,44,45,47,49,59,61,89,107,109,135,270,327,455,545,568,583}) {
        Search test(25, m);
        bool finished = test.visit<limit>(0, 0, test.later[0]);
        std::cout << "m=" << m << " visits=" << test.visits
                  << (finished ? " complete" : " truncated") << '\n';
        if (finished != (m == 44)) throw std::logic_error("sensitivity regression");
    }
}

int main(int argc, char** argv) {
    if (argc == 2 && std::string_view(argv[1]) == "--comparisons") {
        comparisons();
        return 0;
    }
    if (argc != 1) throw std::invalid_argument("expected no flag or --comparisons");
    Search(25,44).exact();
    Search(24,44).exact();
    screen();
}
