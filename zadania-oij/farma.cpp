// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Farma (far) - XVI OIJ, I etap

    Obserwacje:
    1. Niech A = liczba kur, B = liczba krów. Głowy: A + B = X, nogi: 2A + 4B = Y.
    2. Odejmujemy od drugiego równania podwojone pierwsze: 2B = Y - 2X, czyli B = Y / 2 - X,
       a potem A = X - B.
    3. Zadanie gwarantuje, że rozwiązanie istnieje, więc Y jest parzyste i dzielenie jest dokładne.
    Złożoność: O(1).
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
    ll x, y;
    cin >> x >> y;
    ll b = y / 2 - x; // liczba krów (obs. 2)
    ll a = x - b;     // liczba kur
    cout << a << ' ' << b << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
