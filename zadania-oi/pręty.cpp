// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech a to polowa kata srodkowego luku o promieniu R. Wtedy cieciwa l = 2R sin(a), a luk l + d = 2Ra.
// 2. Zatem sin(a) / a = l / (l + d). Lewa strona maleje na (0, pi), wiec a znajdujemy wyszukiwaniem binarnym.
// 3. Strzalka luku to h = R(1 - cos(a)) = l / 2 * tan(a / 2). Wynik zaokraglamy do najblizszej calkowitej.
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

void solve(){
    int n;
    cin >> n;
    while(n--){
        long double l, d;
        cin >> l >> d;
        long double a = 0, b = acosl(-1);
        for(int i = 0; i < 60; i++){
            long double m = (a + b) / 2;
            if(sinl(m) * (l + d) > l * m) a = m;    // luk jeszcze za plaski
            else b = m;
        }
        cout << llroundl(l / 2 * tanl(a / 2)) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
