// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Symulator (symulator) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Płace tworzą permutację 1..n. Jedna zamiana może zwiększyć liczbę cykli permutacji najwyżej o 1,
       a posortowana permutacja ma n cykli.
    2. Minimalna liczba zamian = n - (liczba cykli).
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
    vector<int> a(n + 1);
    for(int i = 1; i <= n; i++) cin >> a[i];
    vector<bool> odw(n + 1, false);
    int cykle = 0;
    for(int i = 1; i <= n; i++){
        if(odw[i]) continue;
        cykle++;
        for(int j = i; !odw[j]; j = a[j]) odw[j] = true;
    }
    cout << n - cykle << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
