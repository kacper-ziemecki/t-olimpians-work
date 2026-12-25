// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Słowo o przesunięciu s = (a, b) powtarzane w kółko odwiedza {prefiksy} + H, gdzie H = <s>. Prefiksy muszą trafić w każdą warstwę G/H, a warstw jest co najmniej g = nwd(n, m), więc k >= g. Dla g = 1 wystarczy "DP" (k = 2).
// 2. Dla k = g: rząd s musi wynosić nww(n, m), wtedy G/H ~ Z_g przez psi(x, y) = u*x + v*y. Prefiksy mają tworzyć cykl Hamiltona w Z_g z krokami +-u (D/G) i +-v (P/L).
// 3. Rząd (a, b) = nww(n/nwd(a,n), m/nwd(b,m)). Próbujemy kolejno rodzin:
//    - D^a P^(g-a): psi = x + y, prefiksy dają 0..g-1;
//    - g nieparzyste: D^x P G^(x-1) P, czyli (1, 2) (lub zamienione (2, 1)), dwa rzędy z v = x;
//    - g parzyste, c nieparzyste: zygzak D P^(g-2c+1) D P (G P / D P)... P daje (1, g-c), gdzie psi(P) = 1, psi(D) = c.
// 4. Z postulatu Bertranda istnieje liczba pierwsza p w (g/2, g). Nie może dzielić jednocześnie "strony n" i "strony m", więc któraś z par (1, p) lub (p, 1) ma pełny rząd. Odpowiedź ma zawsze długość g.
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

ll lcmll(ll a, ll b){ return a / __gcd(a, b) * b; }
ll n, m, g, L;
bool ordOK(ll a, ll b){ return lcmll(n / __gcd(a, n), m / __gcd(b, m)) == L; } // gcd(0, n) = n
string swp(string w){ // zamiana rol osi: D<->P, G<->L
    for(char &c : w) c = c == 'D' ? 'P' : c == 'P' ? 'D' : c == 'G' ? 'L' : 'G';
    return w;
}
void out(const string &w){ cout << w.size() << endl << w << endl; }

void solve(){
    cin >> n >> m;
    g = __gcd(n, m); L = lcmll(n, m);
    if(g == 1){ out("DP"); return; }
    for(ll a = 0; a <= g; a++) if(ordOK(a, g - a)){ out(string(a, 'D') + string(g - a, 'P')); return; }
    if(g % 2){ // (1, 2): dwa rzedy dlugosci x+1 i x
        ll x = (g - 1) / 2;
        string w = string(x, 'D') + "P" + string(x - 1, 'G') + "P";
        out(ordOK(1, 2) ? w : swp(w));
        return;
    }
    for(ll c = 3; 2 * c <= g; c += 2){ // (1, g-c): zygzak po dolnej i gornej czesci
        string w = "D" + string(g - 2 * c + 1, 'P') + "DP";
        for(ll j = 2; j < c; j++){
            if(j % 2 == 0){ w += 'G'; if(j < c - 1) w += 'P'; }
            else w += "DP";
        }
        w += 'P';
        if(ordOK(1, g - c)){ out(w); return; }
        if(ordOK(g - c, 1)){ out(swp(w)); return; }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
