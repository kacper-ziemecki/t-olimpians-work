// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Mnożenie (mno) - XVI OIJ, I etap

    Obserwacje:
    1. Przydają się tylko klocki A > 1 będące dzielnikami T, a iloczyn każdego dobrego wyboru
       jest dzielnikiem T. T <= 10^18 ma najwyżej 103 680 dzielników.
    2. Rozkład T: dzielenie próbne do 10^6 zostawia resztę R bez dzielników <= 10^6, więc
       R ma najwyżej 2 czynniki pierwsze (bo (10^6)^3 = 10^18): R = 1, p, p^2 albo p * q.
       Kwadrat wykrywamy pierwiastkiem. p * q rozdzielamy przez NWD(A_i, R), jeśli któryś
       klocek zawiera tylko jeden z czynników. Jeśli żaden nie rozdziela R, to każdy klocek
       zawiera R w całości albo wcale - wtedy R traktujemy jak jedną "liczbę pierwszą".
    3. Dzielnik T to wektor wykładników (c_1, ..., c_k), c_j <= e_j. Numerujemy dzielniki
       w systemie o zmiennej podstawie: id = suma c_j * krok_j. Pomnożenie przez klocek
       = dodanie jego id, o ile żaden wykładnik nie przekroczy e_j.
    4. Plecak 0/1 po dzielnikach: dp[d] = najmniej klocków o iloczynie d. Dla klocka a
       przeglądamy d malejąco: dp[d * a] = min(dp[d * a], dp[d] + 1) - każdy klocek raz.
    5. Odtwarzanie: took[i][d] = czy klocek i poprawił dp[d]. Idziemy od T po klockach
       od ostatniego: jeśli took[i][d], bierzemy klocek i oraz d = d / A_i.
    Złożoność: O(10^6 + N * D * k), D <= 103 680 dzielników, k <= 15 liczb pierwszych.
*/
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

void solve(){
    int n;
    ll t;
    cin >> n >> t;
    vector<ll> a(n);
    for(auto &v : a) cin >> v;

    // rozkład T na pary względnie pierwsze "liczby pierwsze" pr[j] z wykładnikami e[j] (obs. 2)
    vector<ll> pr;
    vector<int> e;
    ll r = t;
    for(ll p = 2; p <= 1000000 && p * p <= r; p++)
        if(r % p == 0){
            int c = 0;
            while(r % p == 0) r /= p, c++;
            pr.pb(p), e.pb(c);
        }
    if(r > 1){
        ll s = sqrtl((long double)r);
        while(s * s > r) s--;
        while((s + 1) * (s + 1) <= r) s++;
        if(s * s == r) pr.pb(s), e.pb(2); // R = p^2
        else{
            ll g = 1; // dzielnik rozdzielający R = p * q
            for(ll v : a)
                if(t % v == 0){
                    ll x = __gcd(v, r);
                    if(x > 1 && x < r){ g = x; break; }
                }
            if(g > 1) pr.pb(g), e.pb(1), pr.pb(r / g), e.pb(1);
            else pr.pb(r), e.pb(1); // R jako jedna "liczba pierwsza"
        }
    }

    // numeracja dzielników (obs. 3): dig[x * k + j] = wykładnik pr[j] w dzielniku x
    int k = pr.size();
    vector<int> step(k + 1, 1);
    for(int j = 0; j < k; j++) step[j + 1] = step[j] * (e[j] + 1);
    int D = step[k];
    vector<unsigned char> dig((size_t)D * k);
    for(int x = 0; x < D; x++)
        for(int j = 0; j < k; j++) dig[(size_t)x * k + j] = x / step[j] % (e[j] + 1);

    // plecak 0/1 (obs. 4)
    const int INF = 1e9;
    vector<int> dp(D, INF), off(n, -1); // off[i] = id klocka i (-1 = klocek nieprzydatny)
    vector<vector<bool>> took(n, vector<bool>(D, false));
    dp[0] = 0;
    for(int i = 0; i < n; i++){
        if(a[i] == 1 || t % a[i] != 0) continue; // obs. 1
        vector<int> c(k, 0);
        ll v = a[i];
        int id = 0;
        for(int j = 0; j < k; j++){
            while(v % pr[j] == 0) v /= pr[j], c[j]++;
            id += c[j] * step[j];
        }
        off[i] = id;
        for(int x = D - 1; x >= 0; x--){
            if(dp[x] == INF) continue;
            bool ok = true; // czy x * A_i nadal dzieli T
            for(int j = 0; j < k && ok; j++) if(dig[(size_t)x * k + j] + c[j] > e[j]) ok = false;
            if(ok && dp[x] + 1 < dp[x + id]){
                dp[x + id] = dp[x] + 1;
                took[i][x + id] = true;
            }
        }
    }

    if(dp[D - 1] == INF){ // D - 1 = id liczby T
        cout << "NIE" << endl;
        return;
    }
    // odtworzenie wyboru (obs. 5)
    vector<ll> res;
    int x = D - 1;
    for(int i = n - 1; i >= 0; i--)
        if(off[i] >= 0 && took[i][x]) res.pb(a[i]), x -= off[i];
    cout << res.size() << endl;
    for(int i = 0; i < (int)res.size(); i++) cout << res[i] << (i + 1 < (int)res.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
