// Independent reproduction for q=17 and q=41. C++20, no inputs.
// The root counts as one prefix. A "lower" record certifies >= limit.
#include <algorithm>
#include <array>
#include <bit>
#include <bitset>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <stdexcept>
#include <utility>
#include <vector>

namespace {
constexpr int limit = 500000;
constexpr int capacity = 576;
constexpr int words = capacity / 64;
using Cells = std::bitset<capacity>;
using Word = std::uint64_t;
using Mask = std::array<Word,words>;

void require(bool ok) {
    if (!ok) throw std::logic_error("independent verification failed");
}

bool prime(int x) {
    for (int d=2; d*d<=x; ++d) if (x%d==0) return false;
    return x>=2;
}

// Compute T^e = a+bT+hT^2 with T^3=T+c. The diagonal entries of the
// multiplication matrix of T^e in the power basis are a, a+h, a+h.
Cells make_tile(int q, int c, int g) {
    const int v = q*q+q+1, n = (v-1)/3;
    require(q%3==2 && prime(q) && prime(v) && n<=capacity);
    for (int x=0; x<q; ++x) require((x*x*x-x-c)%q!=0);
    std::vector<bool> zero(v), seen(v);
    int a=1, b=0, h=0;
    for (int e=0; e<v; ++e) {
        zero[e] = (3*a+2*h)%q==0;
        int next = (a+h)%q;
        a = c*h%q;
        h = b;
        b = next;
    }
    require(a!=0 && b==0 && h==0 && !zero[0]);

    // Check that g enumerates all nonzero residues and that the three
    // exponents over each quotient label agree on vanishing of the trace.
    Cells tile;
    int x=1;
    for (int i=0; i<v-1; ++i) {
        require(x!=0 && !seen[x]);
        seen[x]=true;
        if (i==n) require(x==q || x==q*q);
        if (i<n) tile[i]=zero[x];
        else require(tile[i%n]==zero[x]);
        x=x*g%v;
    }
    require(x==1 && 3*int(tile.count())==q+1);
    return tile;
}

void insert(Mask& mask, int x) {
    mask[x/64] |= Word{1}<<(x%64);
}

// Bits identify original shifts x, independent of their projection.
// Visit siblings by x. The ordering constraint applies along paths.
struct Search {
    int k;
    int total=0;
    std::array<Mask,capacity> successor{};
    std::array<Mask,22> due{};

    bool visit(const Mask& live, int size) {
        require(size<k);  // the one-above-maximum target cannot occur
        if (++total==limit) return true;
        for (int w=0; w<words; ++w) {
            Word choices=live[w] & due[size][w];
            while (choices) {
                int x=64*w+std::countr_zero(choices);
                choices &= choices-1;
                Mask child;
                for (int t=0; t<words; ++t)
                    child[t]=live[t] & successor[x][t];
                if (visit(child,size+1)) return true;
            }
        }
        return false;
    }
};

void scan(int q, int c, int g, int target) {
    const int n=q*(q+1)/3;
    const Cells tile=make_tile(q,c,g);
    std::vector<Cells> shifted(n);
    std::vector<int> compatible;
    Mask initial{};
    for (int x=0; x<n; ++x) {
        // Bits above n-1 do not belong to the cyclic group.
        shifted[x]=(tile<<x) | (tile>>(n-x));
        for (int i=n; i<capacity; ++i) shifted[x].reset(i);
        if ((tile & shifted[x]).none()) {
            compatible.push_back(x);
            insert(initial,x);
        }
    }
    for (int m=1; m<=n/2; ++m) {
        int score=0;
        for (int d=1; d<n; ++d) {
            if ((tile & shifted[d]).any()) {
                int p=m*d%n;
                score+=std::min(p,n-p);
            }
        }
        Search search{target};
        require(target>=2 && target<=int(search.due.size()));
        for (int x:compatible) {
            int p=m*x%n;
            for (int i=1; i<target; ++i)
                if (target*p<=n*i) insert(search.due[i],x);
            for (int y:compatible)
                if (std::pair{p,x}<std::pair{m*y%n,y} && (shifted[x] & shifted[y]).none())
                    insert(search.successor[x],y);
        }
        bool capped=search.visit(initial,1);
        std::cout << q << ',' << m << ',' << std::gcd(n,m) << ',' << score
                  << ',' << search.total << ',' << (capped ? "lower" : "exact") << '\n';
    }
}
} // namespace

int main() {
    std::cout << "q,m,gcd,L,prefixes,status\n";
    scan(17,2,5,15);
    scan(41,1,3,21);
}
