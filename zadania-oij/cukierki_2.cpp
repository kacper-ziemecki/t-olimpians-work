// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Cukierki (cukierki) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. B * 10^K + B, gdzie K to liczba cyfr B, to po prostu zapis B doklejony do siebie samego.
    2. B ma do 101 cyfr - działamy na napisie.
    Złożoność: O(K).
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
    string b;
    cin >> b;
    cout << b << b << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
