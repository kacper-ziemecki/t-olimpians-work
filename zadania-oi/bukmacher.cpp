// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zyski zakladow zaleza tylko od maski p, wiec dla kazdej maski pamietamy najlepsza wartosc -cena i liczbe zakladow, ktore ja maja.
// 2. Mecze przetwarzamy po kolei jak w transformacie po podzbiorach: po meczu j komorka o masce w opisuje zaklady, ktorych pierwsze mecze oceniono juz wzgledem wyniku w.
// 3. Komorke dla wyniku 0 liczymy z zakladow obstawiajacych 0 (z wygrana a_j) i 1 (bez wygranej), a dla wyniku 1 odwrotnie z wygrana b_j. Przy remisie liczby sie dodaja.
// 4. Dostajemy odpowiedzi dla wszystkich 2^n pytan w czasie O(n 2^n).
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;

const ll NEG = -(1LL << 60);
struct Best{ ll v; int c; };

// laczy dwa zbiory zakladow
Best join(Best a, Best b){
    if(a.v != b.v) return a.v > b.v ? a : b;
    return {a.v, a.c + b.c};
}

int to_mask(const string& s){
    int r = 0;
    for(char c : s) r = 2 * r + c - '0';
    return r;
}

void solve(){
    int n, z, q;
    cin >> n;
    vector<ll> a(n), b(n);
    for(auto& x : a) cin >> x;
    for(auto& x : b) cin >> x;
    vector<Best> f(1 << n, {NEG, 0});
    cin >> z;
    string s;
    while(z--){
        ll k;
        cin >> s >> k;
        Best& x = f[to_mask(s)];
        x = join(x, {-k, 1});
    }
    for(int j = 0; j < n; j++){
        int bit = 1 << (n - 1 - j); // pierwszy znak to najwyzszy bit
        for(int w = 0; w < 1 << n; w++){
            if(w & bit) continue;
            Best x = f[w], y = f[w | bit];
            f[w] = join({x.v + a[j], x.c}, y);
            f[w | bit] = join(x, {y.v + b[j], y.c});
        }
    }
    cin >> q;
    while(q--){
        cin >> s;
        Best x = f[to_mask(s)];
        cout << x.v << ' ' << x.c << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
