// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żetony (zetony) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Liczba parzysta (także 0) dokłada na stos CC, nieparzysta - Z.
    2. Stos wypisujemy od dołu, czyli w kolejności podawania liczb.
    Złożoność: O(n).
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
    int n;
    cin >> n;
    string stos;
    for(int i = 0; i < n; i++){
        int x;
        cin >> x;
        stos += (x % 2 == 0 ? "CC" : "Z");
    }
    cout << stos << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
