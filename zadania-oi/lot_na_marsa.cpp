// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech S[i] to suma (paliwo - odleglosc) dla pierwszych i stacji. Jadac ze stacji i w prawo paliwo starcza, gdy zadna suma S po drodze nie jest mniejsza od sumy na starcie.
// 2. Dla startu i trzeba, zeby minimum z S[i+1..n] oraz z S[n] + S[1..i] bylo >= S[i]. Wystarcza minima sufiksowe i prefiksowe.
// 3. Dla jazdy w druga strone odwracamy kolejnosc stacji (odleglosci przesuwaja sie o jedna) i robimy to samo.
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

const int N = 1e6 + 5;
int n, p[N], d[N];
long long S[N]; // S[i] - minimum sum od i do konca
bool ok[N];

void licz(bool odwr){
    long long s = 0, suma = 0, pref = 0;
    for(int i = 0; i < n; i++) suma += p[i] - d[i];
    if(suma < 0) return;
    S[n] = suma;
    s = suma;
    for(int i = n - 1; i > 0; i--) s -= p[i] - d[i], S[i] = min(S[i + 1], s);
    s = 0;
    for(int i = 0; i < n; i++){
        if(min(S[i + 1], suma + pref) >= s) ok[odwr ? n - 1 - i : i] = 1;
        s += p[i] - d[i];
        pref = min(pref, s);
    }
}

void solve(){
    cin >> n;
    for(int i = 0; i < n; i++) cin >> p[i] >> d[i];
    licz(0);
    reverse(p, p + n);
    reverse(d, d + n);
    rotate(d, d + 1, d + n);
    licz(1);
    for(int i = 0; i < n; i++) cout << (ok[i] ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
