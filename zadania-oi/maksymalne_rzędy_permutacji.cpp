// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Rzad permutacji to NWW dlugosci cykli. Najtaniej uzyskac dany rzad cyklami o dlugosciach bedacych potegami roznych liczb pierwszych.
// 2. dp[j] = najwiekszy rzad przy sumie dlugosci <= j. Dla kazdej liczby pierwszej bierzemy jedna jej potege albo zadna.
// 3. Najwieksza potrzebna liczba pierwsza jest mniejsza niz 1.4 * sqrt(n ln n), a wynik ma mniej niz 512 bitow. Liczymy na wlasnych duzych liczbach, a logarytmem szybko odrzucamy wyraznie gorsze mozliwosci.
// 4. Dlugosci cykli odzyskujemy rozkladajac dp[n] na czynniki.
// 5. Najwczesniejsza permutacja: najpierw jak najwiecej punktow stalych, potem cykle od najkrotszego, kazdy postaci s+1, s+2, ..., s.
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

struct duza{
    unsigned t[16]; // od najmniej znaczacego slowa
    double lg;      // logarytm tej liczby
    duza razy(unsigned x, double l) const{
        duza w;
        unsigned long long c = 0;
        for(int i = 0; i < 16; i++) c += 1ULL * t[i] * x, w.t[i] = c, c >>= 32;
        w.lg = lg + l;
        return w;
    }
    // dzieli przez x i zwraca reszte
    unsigned dziel(unsigned x){
        unsigned long long c = 0;
        for(int i = 15; i >= 0; i--) c = c << 32 | t[i], t[i] = c / x, c %= x;
        return c;
    }
    bool operator<(const duza &o) const{
        for(int i = 15; i >= 0; i--) if(t[i] != o.t[i]) return t[i] < o.t[i];
        return 0;
    }
};

duza dp[10001];

void solve(){
    int d;
    cin >> d;
    vector<int> zap(d);
    for(int &n : zap) cin >> n;
    int N = *max_element(zap.begin(), zap.end());
    for(int j = 0; j <= N; j++) dp[j].t[0] = 1;
    vector<int> pierwsze;
    for(int p = 2; p <= N && p < 1.4 * sqrt(N * log(N)) + 5; p++){
        bool ok = 1;
        for(int q : pierwsze) ok &= p % q > 0;
        if(!ok) continue;
        pierwsze.pb(p);
        double l = log(p);
        for(int j = N; j >= p; j--){
            double lq = l;
            for(int q = p; q <= j; q *= p, lq += l)
                if(dp[j - q].lg + lq > dp[j].lg - 1e-7) dp[j] = max(dp[j], dp[j - q].razy(q, lq));
        }
    }
    for(int n : zap){
        duza x = dp[n];
        vector<int> cykle;
        int s = n; // ile zostaje punktow stalych
        for(int p : pierwsze){
            int q = 1;
            for(duza y = x; y.dziel(p) == 0; x = y) q *= p;
            if(q > 1) cykle.pb(q), s -= q;
        }
        sort(cykle.begin(), cykle.end());
        vector<int> wyn;
        for(int i = 1; i <= s; i++) wyn.pb(i);
        for(int c : cykle){
            for(int i = 2; i <= c; i++) wyn.pb(s + i);
            wyn.pb(s + 1);
            s += c;
        }
        for(int i = 0; i < n; i++) cout << wyn[i] << (i + 1 < n ? ' ' : '\n');
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
