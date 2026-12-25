// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bajtus zawsze zabiera caly stos, a Bajtoni wyrownuje pare. Para (a,a) wymaga tyle rund, ile a ma cyfr dwojkowych,
//    a gdy pary sa niezalezne, gra trwa 2*(suma tych liczb)+1 ruchow.
// 2. Gdy jakas para sie konczy, Bajtoni musi ruszyc inna pare. Robi to bez straty, jesli jej liczebnosc nie spada ponizej
//    potegi dwojki; wtedy zyskuje dodatkowa runde.
// 3. Przejrzenie malych gier pokazuje, ile "darmowych" ruchow daje liczba a: zalezy to tylko od L - liczby jedynek
//    na poczatku zapisu dwojkowego - i wynosi 1-2^(1-L). Dodatkowych rund jest tyle, ile wynosi calosc z sumy.
// 4. Wynik: 2*(suma liczb cyfr + floor(suma (1-2^(1-L))))+1. Ulamki liczymy dokladnie, w jednostkach 2^-30.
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
    cin>>n;
    ll bits=0,extra=0;
    while(n--){
        int a;
        cin>>a;
        int b=32-__builtin_clz(a),L=0;
        while(L<b && a>>(b-1-L)&1) L++;
        bits+=b;
        extra+=(1<<30)-(1<<(31-L));
    }
    cout<<2*(bits+(extra>>30))+1<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
