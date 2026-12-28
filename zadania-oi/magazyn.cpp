// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. max(|dx|, |dy|) = (|du| + |dv|) / 2 dla u = x + y oraz v = x - y. Zmienne u i v mozna wiec optymalizowac osobno.
// 2. Dla jednej zmiennej najlepsza jest mediana wazona.
// 3. Punkt (u, v) odpowiada skrzyzowaniu tylko przy jednakowej parzystosci u i v. Gdy sie rozni, z wypuklosci wystarczy przesunac u albo v o 1 i wybrac najtansza z 4 mozliwosci.
// 4. Sam koszt nie miesci sie w 64 bitach, ale zmiana kosztu przy przesunieciu o 1 to roznica sum wag po obu stronach.
// 5. Na koncu przycinamy wynik do prostokata ze sklepami, co nigdy nie zwieksza odleglosci.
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
int n;
vector<array<int, 3>> s; // x, y, t

// mediana wazona (med) i najtanszy krok o 1: {zmiana kosztu, kierunek}
pair<ll, int> mediana(int znak, int &med){
    vector<pair<int, int>> a;
    ll suma = 0, pref = 0;
    for(auto [x, y, t] : s) a.pb({x + znak * y, t}), suma += t;
    sort(a.begin(), a.end());
    for(auto [x, t] : a){
        pref += t;
        if(2 * pref >= suma){
            med = x;
            break;
        }
    }
    ll mniej = 0, wiecej = 0;
    for(auto [x, t] : a) mniej += x < med ? t : 0, wiecej += x > med ? t : 0;
    return min(make_pair(suma - 2 * wiecej, 1), make_pair(suma - 2 * mniej, -1));
}

void solve(){
    cin >> n;
    s.resize(n);
    int x1 = 1e9, x2 = 0, y1 = 1e9, y2 = 0;
    for(auto &[x, y, t] : s){
        cin >> x >> y >> t;
        x1 = min(x1, x), x2 = max(x2, x);
        y1 = min(y1, y), y2 = max(y2, y);
    }
    int u, v;
    auto a = mediana(1, u), b = mediana(-1, v);
    if((u + v) % 2){
        if(a.first <= b.first) u += a.second;
        else v += b.second;
    }
    cout << max(x1, min(x2, (u + v) / 2)) << ' ' << max(y1, min(y2, (u - v) / 2)) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
