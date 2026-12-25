// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pomarancza to +1, jablko to -1, s[i] - suma prefiksowa. Fragment (l,r] jest dobry, gdy s[l] jest najmniejsze,
//    a s[r] najwieksze wsrod s[l..r].
// 2. Dla ustalonego l patrzymy na blok od l do miejsca przed pierwsza suma mniejsza od s[l].
//    Najlepszy koniec r to ostatnie maksimum w tym bloku.
// 3. Bloki utrzymujemy stosem, idac od prawej: blok l sklada sie z samego l i kolejnych blokow o poczatkach >= s[l].
//    Kazdy blok pamieta swoje ostatnie maksimum. Razem O(n).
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

int s[1000005],best_[1000005],st[1000005];

void solve(){
    int n;
    string a;
    cin>>n>>a;
    for(int i=1;i<=n;i++) s[i]=s[i-1]+(a[i-1]=='p' ? 1 : -1);
    int top=0,res=0;
    for(int l=n;l>=0;l--){
        int b=l;  // ostatnie maksimum w bloku l
        while(top && s[st[top]]>=s[l]){
            int x=best_[st[top--]];
            if(s[x]>=s[b]) b=x;
        }
        best_[l]=b;
        st[++top]=l;
        res=max(res,b-l);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
