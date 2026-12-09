// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ułamki (ulamki) - VIII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Ułamek 0.(d), gdzie okres d ma L cyfr, to d / (10^L - 1) (np. 0.(18) = 18/99).
    2. Okres czytamy jako napis, bo wiodące zera wliczają się do L.
    3. Skracamy przez NWD licznika i mianownika (mieszczą się w long long).
    Złożoność: O(L).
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
    string s;
    cin >> s;
    long long a = stoll(s), b = 1;
    for(size_t i = 0; i < s.size(); i++) b *= 10;
    b -= 1; // 99...9 (L dziewiątek)
    long long g = __gcd(a, b);
    cout << a / g << '/' << b / g << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
