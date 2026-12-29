// XOR podtablicy to p[i] ^ p[j] dla dwóch prefiksów. Posortowane prefiksy tworzą trie: poddrzewo to spójny przedział,
// więc schodzimy po bitach parą przedziałów i liczymy pary, których XOR jest co najmniej k.
#include <bits/stdc++.h>
using namespace std;

int n, k;
vector<int> p;

// pierwszy indeks w [l, r) z zapalonym bitem b (starsze bity w przedziale są równe)
int podzial(int l, int r, int b) {
    return partition_point(p.begin() + l, p.begin() + r, [&](int x) { return !(x >> b & 1); }) - p.begin();
}

// pary (x z [l1, r1), y z [l2, r2)), dla których starsze bity x ^ y zgadzają się ze starszymi bitami k
long long ile(int l1, int r1, int l2, int r2, int b) {
    if (l1 == r1 || l2 == r2) return 0;
    if (b < 0) return 1LL * (r1 - l1) * (r2 - l2);
    int s1 = podzial(l1, r1, b), s2 = podzial(l2, r2, b);
    if (k >> b & 1) return ile(l1, s1, s2, r2, b - 1) + ile(s1, r1, l2, s2, b - 1);
    return 1LL * (s1 - l1) * (r2 - s2) + 1LL * (r1 - s1) * (s2 - l2)     // tu XOR jest już większy
         + ile(l1, s1, l2, s2, b - 1) + ile(s1, r1, s2, r2, b - 1);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n >> k;
    p.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cin >> p[i];
        p[i] ^= p[i - 1];
    }
    sort(p.begin(), p.end());
    cout << ile(0, n + 1, 0, n + 1, 29) / 2 << "\n";     // każda para policzona w obu kolejnościach
    return 0;
}
