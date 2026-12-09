// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sad (sad) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Twierdzenie Picka: 2P = 2I + B - 2, więc punktów wewnątrz jest I = (2P - B + 2) / 2.
    2. 2P to wartość bezwzględna iloczynu wektorowego, a na boku od P do Q leży
       gcd(|dx|, |dy|) punktów kratowych (bez jednego końca) - B to suma po bokach.
    3. Trójkąt zdegenerowany (2P = 0) nie ma wnętrza - wynik 0.
    Złożoność: O(log C).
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
    long long x1, y1, x2, y2, x3, y3;
    cin >> x1 >> y1 >> x2 >> y2 >> x3 >> y3;
    long long S2 = llabs((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)); // podwojone pole
    if(S2 == 0){ cout << 0 << endl; return; }
    long long B = __gcd(llabs(x2 - x1), llabs(y2 - y1)) + __gcd(llabs(x3 - x2), llabs(y3 - y2))
                + __gcd(llabs(x1 - x3), llabs(y1 - y3));
    cout << (S2 - B + 2) / 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
