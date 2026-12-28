// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zamiast odbijac promien, odbijamy pulapke. Promien leci prosto i trafia w laser, gdy kazda wspolrzedna drogi jest wielokrotnoscia wymiaru 2x, 2y, 2z.
// 2. Skracamy ulamki k/(2x) = p/q. Promien wraca po czasie NWW(q) / NWD(p), a droga to (kx + ky + kz) * NWW(q) / NWD(p).
// 3. Promien trafia w krawedz, gdy dwie wspolrzedne naraz sa nieparzystymi wielokrotnosciami x i y. Nie zdarzy sie to, gdy liczby k/x maja parami rozne potegi dwojki w rozkladzie.
// 4. Czas nie przekracza T = NWW(2x, 2y, 2z). Przegladamy punkty od najwiekszej sumy wspolrzednych i konczymy, gdy suma * T nie poprawi juz wyniku. W praktyce wystarcza kilka krokow.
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

int bity(int a){ return __builtin_ctz(a); }

// dlugosc drogi promienia skierowanego w punkt k (0, gdy kierunek jest zly)
long long droga(const array<int, 3> &k, const array<int, 3> &w){
    long long nww = 1, nwd = 0;
    set<int> dwojki;
    int niezer = 0;
    for(int i = 0; i < 3; i++) if(k[i]){
        int d = __gcd(k[i], 2 * w[i]), q = 2 * w[i] / d;
        nww = nww / __gcd(nww, (long long)q) * q;
        nwd = __gcd(nwd, (long long)k[i] / d);
        dwojki.insert(bity(k[i]) - bity(w[i]));
        niezer++;
    }
    if(!niezer || (int)dwojki.size() < niezer) return 0;
    return (k[0] + k[1] + k[2]) * nww / nwd;
}

void solve(){
    int K;
    cin >> K;
    while(K--){
        array<int, 3> w, naj{};
        cin >> w[0] >> w[1] >> w[2];
        long long T = 1, wyn = 0, suma = w[0] + w[1] + w[2];
        for(long long x : w) T = T / __gcd(T, 2 * x) * 2 * x;
        for(int s = 0; (suma - s) * T > wyn; s++) // s - o ile suma jest mniejsza od najwiekszej
            for(int i = 0; i <= min(s, w[0]); i++)
                for(int j = 0; j <= min(s - i, w[1]); j++) if(s - i - j <= w[2]){
                    array<int, 3> k = {w[0] - i, w[1] - j, w[2] - (s - i - j)};
                    long long d = droga(k, w);
                    if(d > wyn) wyn = d, naj = k;
                }
        cout << naj[0] << ' ' << naj[1] << ' ' << naj[2] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
