// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Obrot przenosi pierwsza cyfre na koniec, a zera wiodace znikaja za darmo. Zwiekszanie dziala na koncu liczby.
// 2. Do 1 dochodzimy tylko obrotem z 10...0, a do 10...0 tylko przez +1 z 99...9. Celem jest wiec liczba z samych dziewiatek, a potem 2 ruchy.
// 3. Plan: na poczatku podbijamy ostatnie t cyfr (U) do samych dziewiatek, co kosztuje 10^t - 1 - U. Potem przewijamy j pierwszych niezerowych cyfr: kazda trafia na koniec i podbijamy ja do 9 (1 + (9 - c) ruchow), a zera za nia znikaja.
// 4. Warunek: miedzy przewinietymi cyframi a koncowka U stoja same dziewiatki. Koszt rosnie z j, wiec dla kazdego t bierzemy najmniejsze dobre j (t <= 9 wystarcza).
// 5. Druga mozliwosc: przewinac wszystkie niezerowe cyfry. Wzor zgadza sie z BFS dla wszystkich n < 300000.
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
    string s;
    cin >> s;
    int L = s.size();
    vector<int> pos;
    vector<ll> pre = {0}; // pre[j] = suma (9 - c) po j pierwszych niezerowych cyfrach
    for(int i = 0; i < L; i++)
        if(s[i] != '0'){ pos.pb(i); pre.pb(pre.back() + '9' - s[i]); }
    int m = pos.size();
    if(m == 1 && s[pos[0]] == '1'){ cout << (L > 1 ? 1 : 0) << endl; return; }
    ll ans = m + pre[m] + 2; // przewijamy wszystko
    for(int t = 1; t <= min(L, 9); t++){
        ll U = 0, P = 1;
        for(int i = L - t; i < L; i++) U = U * 10 + s[i] - '0', P *= 10;
        int p = L - t; // poczatek bloku dziewiatek przed koncowka
        while(p > 0 && s[p - 1] == '9') p--;
        int j = lower_bound(pos.begin(),pos.end(), p) - pos.begin();
        if(j < m && pos[j] <= L - t) ans = min(ans, j + pre[j] + (P - 1 - U) + 2);
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
