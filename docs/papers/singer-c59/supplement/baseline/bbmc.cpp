// Decision variant of BBMC2. See README.md for the algorithm and protocol.
// c++ -O3 -std=c++20 bbmc.cpp -o bbmc
#include <algorithm>
#include <array>
#include <bit>
#include <charconv>
#include <cstdint>
#include <iostream>
#include <stdexcept>
#include <string_view>
#include <vector>

using U64 = std::uint64_t;
using Graph = std::vector<std::vector<unsigned char>>;
enum class Answer { yes, no, unknown };

void check(bool condition) {
    if (!condition) throw std::logic_error("failed consistency check");
}

// Reverse of minimum current degree elimination, ties by lowest input index.
std::vector<int> smallest_last(const Graph& g) {
    const int n = int(g.size());
    std::vector<int> order(n), degree(n);
    for (int u = 0; u < n; ++u)
        for (auto edge : g[u]) degree[u] += edge;
    for (int i = n - 1; i >= 0; --i) {
        int u = int(std::min_element(degree.begin(), degree.end()) - degree.begin());
        order[i] = u;
        degree[u] = 2*n;
        for (int v = 0; v < n; ++v) degree[v] -= g[u][v];
    }
    return order;
}

template<int W> struct BBMC {
    using Set = std::array<U64, W>;
    std::vector<int> order, witness;
    std::vector<Set> nbr;
    Set all{};
    U64 limit, nodes = 0, branches = 0, placements = 0, root_done = 0;
    int root_colors = 0;

    static U64 bit(int i) { return U64{1} << (i % 64); }

    BBMC(const Graph& g, U64 cap) : order(smallest_last(g)), nbr(g.size()), limit(cap) {
        check(g.size() <= 64 * W);
        for (int i = 0; i < int(g.size()); ++i) {
            all[i/64] |= bit(i);
            for (int j = 0; j < int(g.size()); ++j)
                if (g[order[i]][order[j]]) nbr[i][j/64] |= bit(j);
        }
    }

    // One maximal independent set per color. The order up to each entry
    // has a proper coloring with at most that entry's bound.
    struct Entry { int index, bound; };
    int color_sort(Set uncolored, Entry* out) const {
        int count = 0, color = 0, first = 0;
        for (;;) {
            while (first < W && !uncolored[first]) ++first;
            if (first == W) return count;
            ++color;
            Set eligible = uncolored;
            for (int w = first; w < W; ++w) {
                while (eligible[w]) {
                    int i = 64*w + std::countr_zero(eligible[w]);
                    out[count++] = {i, color};
                    uncolored[w] &= ~bit(i);
                    eligible[w] &= eligible[w] - 1;
                    for (int k = w; k < W; ++k) eligible[k] &= ~nbr[i][k];
                }
            }
        }
    }

    Answer expand(Set p, int need, bool root = true) {
        if (need == 0) return Answer::yes;
        if (limit && nodes == limit) return Answer::unknown;
        ++nodes;
        Entry entries[64 * W];
        const int n = color_sort(p, entries);
        placements += n;
        if (root) root_colors = n ? entries[n-1].bound : 0;
        for (int j = n - 1; j >= 0; --j) {
            auto [i, bound] = entries[j];
            if (bound < need) break;
            ++branches;
            p[i/64] &= ~bit(i);
            Set child;
            U64 any = 0;
            for (int k = 0; k < W; ++k) {
                child[k] = p[k] & nbr[i][k];
                any |= child[k];
            }
            Answer result = need == 1 ? Answer::yes :
                            any ? expand(child, need-1, false) : Answer::no;
            if (result == Answer::yes) witness.push_back(order[i]);
            if (result != Answer::no) return result;
            if (root) ++root_done;
        }
        return Answer::no;
    }
};

template<int W> void verify(const Graph& g, int need, bool expected) {
    BBMC<W> solver(g, 0);
    check(solver.expand(solver.all, need) == (expected ? Answer::yes : Answer::no));
    check(int(solver.witness.size()) == (expected ? need : 0));
    for (int i = 0; i < int(solver.witness.size()); ++i)
        for (int j = 0; j < i; ++j)
            check(g[solver.witness[i]][solver.witness[j]]);
}

void controls() {
    // All labeled undirected simple graphs on six vertices, all subsets.
    for (unsigned mask = 0; mask < (1u << 15); ++mask) {
        Graph g(6, std::vector<unsigned char>(6));
        unsigned pos = 0;
        for (int u = 0; u < 6; ++u)
            for (int v = 0; v < u; ++v) g[u][v] = g[v][u] = (mask >> pos++) & 1;
        int maximum = 0;
        for (unsigned sub = 1; sub < 64; ++sub) {
            bool clique = true;
            for (int u = 0; u < 6; ++u) if (sub & (1u << u))
                for (int v = 0; v < u; ++v) if (sub & (1u << v))
                    clique &= bool(g[u][v]);
            if (clique) maximum = std::max(maximum, std::popcount(sub));
        }
        for (int k = 1; k <= 6; ++k) verify<1>(g, k, k <= maximum);
    }
    // Complete multipartite controls exercise the full width and partial last word.
    Graph g(853, std::vector<unsigned char>(853));
    for (int parts : {23, 24}) {
        for (int u = 0; u < 853; ++u)
            for (int v = 0; v < 853; ++v) g[u][v] = u%parts != v%parts;
        verify<14>(g, 24, parts == 24);
    }
    BBMC<14> limited(g, 1);
    check(limited.expand(limited.all, 24) == Answer::unknown && limited.nodes == 1);
    std::cout << "196608 six-vertex decisions, two 853-vertex decisions and cutoff passed\n";
}

int main(int argc, char** argv) {
    if (argc == 2 && std::string_view(argv[1]) == "--test") {
        controls();
        return 0;
    }
    U64 cap = 35967460;
    if (argc > 2) throw std::invalid_argument("expected [node-limit|--test]");
    if (argc == 2) {
        std::string_view arg(argv[1]);
        auto [p, ec] = std::from_chars(arg.begin(), arg.end(), cap);
        if (ec != std::errc{} || p != arg.end())
            throw std::invalid_argument("expected unsigned node limit (0 = unlimited)");
    }

    constexpr int N = 1180;
    constexpr int tile[] = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
                            643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154};
    bool forbidden[N]{};
    for (int a : tile) for (int b : tile) forbidden[(a + N - b) % N] = true;
    std::vector<int> shifts;
    for (int x = 1; x < N; ++x) if (!forbidden[x]) shifts.push_back(x);
    int n = int(shifts.size()), edges = 0;
    Graph g(n, std::vector<unsigned char>(n));
    for (int u = 0; u < n; ++u)
        for (int v = 0; v < u; ++v)
            if (!forbidden[shifts[u] - shifts[v]]) {
                g[u][v] = g[v][u] = 1;
                ++edges;
            }
    check(n == 853 && edges == 259728);
    BBMC<14> solver(g, cap);
    auto result = solver.expand(solver.all, 24);
    std::cout << "vertices=" << n << " edges=" << edges << " target=24 cap=" << cap
              << " root_colors=" << solver.root_colors << " nodes=" << solver.nodes
              << " branches=" << solver.branches << " placements=" << solver.placements
              << " root_done=" << solver.root_done << " answer="
              << (result == Answer::unknown ? "UNKNOWN" : result == Answer::no ? "NO" : "YES")
              << '\n';
    if (result == Answer::yes) {
        std::cout << "0";
        for (int i : solver.witness) std::cout << ' ' << shifts[i];
        std::cout << '\n';
    }
}
