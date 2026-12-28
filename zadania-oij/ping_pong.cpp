// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ping pong (pin) - XXI OIJ, I etap

    Obserwacje:
    1. Po odbiciu strzału i paletka stoi dokładnie w a[i], więc dalsza gra nie zależy od pozycji
       startowej. Start ma znaczenie tylko przy pierwszym strzale: |a[1] - p| <= v * t[1].
    2. Między strzałem i a i+1 potrzebna jest prędkość co najmniej
       ceil(|a[i+1] - a[i]| / (t[i+1] - t[i])), bo v jest liczbą całkowitą.
    3. Wymiana kończy się na pierwszym zbyt szybkim przejściu. Trzymamy maksima prefiksowe
       potrzebnych prędkości. Są niemalejące, więc odpowiedź znajduje wyszukiwanie binarne.
    4. v * t[1] sięga 10^18, potrzebny jest long long.
    Złożoność: O((n + q) log n).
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
    vector<ll> t(n), a(n);
    for(int i = 0; i < n; i++) cin >> t[i] >> a[i];

    vector<ll> mx; // mx[i] = prędkość potrzebna, żeby odbić strzały 0..i+1 (po odbiciu strzału 0)
    for(int i = 0; i + 1 < n; i++){
        ll dt = t[i + 1] - t[i];
        ll potrzeba = (abs(a[i + 1] - a[i]) + dt - 1) / dt;
        mx.pb(mx.empty() ? potrzeba : max(mx.back(), potrzeba));
    }

    int q;
    cin >> q;
    while(q--){
        ll p, v;
        cin >> p >> v;
        if(abs(a[0] - p) > v * t[0]) cout << 0 << endl;
        else cout << 1 + (upper_bound(mx.begin(), mx.end(), v) - mx.begin()) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
