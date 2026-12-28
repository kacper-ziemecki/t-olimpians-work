// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tartak (tar) - XXXIV OI, I etap

    Obserwacje:
    1. Z deski l wytniemy k desek długości d, gdy k * d + (k - 1) <= l, czyli
       k = floor((l + 1) / (d + 1)). Niech m = l + 1 i D = d + 1. Maksymalizujemy
       (D - 1) * S(D), gdzie S(D) = suma floor(m_i / D), a M = suma m_i.
    2. Wynik dla D to co najwyżej (D - 1) / D * M < M - M / D. Mając jakikolwiek wynik W, możemy
       pominąć wszystkie D < M / (M - W). Dobry W dostajemy z D bliskich sqrt(2M / n).
    3. S(D) zmienia się tylko w punktach D = floor(m_i / q) i tam rośnie o 1, gdy D maleje.
       Dla D >= g takich punktów jest najwyżej M / g. Po odcięciu z obserwacji 2 jest ich
       rzędu sqrt(n * M), czyli około 1.4 * 10^8 w najgorszym przypadku.
    4. Punkty z D <= 2^20 zliczamy w tablicy, a większych jest najwyżej M / 2^20, więc je sortujemy.
       Potem idziemy od największego D i utrzymujemy S(D).
    Złożoność: O(sqrt(n * M)).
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
    cin >> n;
    vector<ll> m(n);
    ll M = 0, mx = 0;
    for(ll &x : m){
        cin >> x;
        x++;
        M += x;
        mx = max(mx, x);
    }

    ll wynik = 0;
    auto policz = [&](ll D){
        if(D < 2 || D > mx) return;
        ll s = 0;
        for(ll x : m) s += x / D;
        wynik = max(wynik, s * (D - 1));
    };
    ll srodek = sqrtl(2.0L * M / n);
    for(int i = -5; i <= 5; i++) policz(srodek + i * (srodek / 20 + 1));
    policz(mx);
    ll g = max(2LL, M / (M - wynik)); // mniejsze D nie dadzą lepszego wyniku

    const ll X = 1 << 20;
    vector<int> ile(X + 1, 0);
    vector<ll> duze;
    for(ll x : m){
        ll q = 1;
        for(; x / q > X; q++) duze.pb(x / q);
        ll kon = x / g;
        double xd = x;
        for(; q <= kon; q++) ile[(int)(xd / (double)q)]++; // dokładne, bo x < 2^53
    }
    sort(duze.rbegin(), duze.rend());

    ll s = 0;
    for(size_t i = 0; i < duze.size(); i++){
        s++;
        if(i + 1 == duze.size() || duze[i + 1] != duze[i]) wynik = max(wynik, s * (duze[i] - 1));
    }
    for(ll D = min(X, mx); D >= g; D--)
        if(ile[D]){
            s += ile[D];
            wynik = max(wynik, s * (D - 1));
        }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
