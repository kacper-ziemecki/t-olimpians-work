// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pola osiagalne tworza krate. Dodanie do wektora wielokrotnosci innego wektora nie zmienia kraty, wiec mozna dzialac jak w algorytmie Euklidesa.
// 2. Trzymamy baze postaci (a, b), (0, d). Nowy wektor (x, y) laczymy z (a, b) Euklidesem po pierwszej wspolrzednej. Zostaje wektor (0, r), wiec d = NWD(d, r).
// 3. Wynik musi miec liczby do 10000, a d moze byc wieksze. Na koncu skracamy baze: od dluzszego wektora odejmujemy najlepsza wielokrotnosc krotszego, dopoki sie skraca (redukcja Gaussa). Tak skrocona baza jest nie dluzsza niz dane wektory.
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
    ll a = 0, b = 0, d = 0;
    while(n--){
        ll x, y;
        cin >> x >> y;
        while(x){
            ll q = a / x;
            a -= q * x;
            b -= q * y;
            swap(a, x);
            swap(b, y);
        }
        d = __gcd(d, abs(y));
        if(d) b %= d;
    }
    ll c = 0; // baza: (a, b) i (c, d)
    while(true){
        if(a * a + b * b > c * c + d * d) swap(a, c), swap(b, d);
        ll q = llround((double)(a * c + b * d) / (a * a + b * b));
        ll e = c - q * a, f = d - q * b;
        if(e * e + f * f >= c * c + d * d) break;
        c = e;
        d = f;
    }
    cout << a << ' ' << b << endl << c << ' ' << d << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
