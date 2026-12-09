// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zderzenie (zderzenie) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. W najniższym punkcie kulki mają prędkości V = sqrt(2 g H) (masa k m) i v = sqrt(2 g h)
       (masa m) i lecą naprzeciw siebie.
    2. Zderzenie jest niesprężyste, więc zachowany jest tylko pęd: k m V - m v = (k + 1) m u.
    3. Wysokość po zderzeniu: u^2 / (2 g) = ((k sqrt(H) - sqrt(h)) / (k + 1))^2 - g się skraca.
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

void solve(){
    double h, H, k;
    cin >> h >> H >> k;
    double u = (k * sqrt(H) - sqrt(h)) / (k + 1); // prędkość po zderzeniu podzielona przez sqrt(2g)
    cout << fixed << setprecision(3) << u * u << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
