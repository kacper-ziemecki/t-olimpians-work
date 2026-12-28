// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pytamy o sumy a[0]+a[i] dla i=1..n-1. Jesli ktoras jest rowna 0 lub 2, to znamy a[0], a z nim caly ciag.
// 2. Jesli wszystkie sa rowne 1, to a[1]=a[2]=...=1-a[0]. Jedno dodatkowe pytanie a[1]+a[2] rozstrzyga.
// 3. Razem najwyzej n pytan.
#include<bits/stdc++.h>
#include "zerlib.h"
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
    int n=daj_n();
    vector<int> s(n),a(n);
    int first=-1;                            // wartosc a[0], jesli juz znana
    for(int i=1;i<n;i++){
        s[i]=suma(0,i);
        if(s[i]!=1) first=s[i]/2;
    }
    if(first<0) first=1-suma(1,2)/2;
    a[0]=first;
    for(int i=1;i<n;i++) a[i]=s[i]-first;
    odpowiedz(a);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
