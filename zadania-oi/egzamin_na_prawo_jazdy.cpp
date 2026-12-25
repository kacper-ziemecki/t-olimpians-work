// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ulica j jest startowa, gdy z jej poczatku da sie dojechac na zachod do 1 i na wschod do n.
// 2. Jadac z j na zachod przechodzimy przerwy j-1,...,1 na coraz wiekszych wysokosciach. Trzeba dobudowac
//    L[j] = (j-1) - (najdluzszy podciag istniejacych ulic, po jednej na przerwe, o nierosnacych wysokosciach,
//    gdy czytamy przerwy od 1 do j-1). Symetrycznie R[i] dla drogi na wschod do n.
// 3. Jesli z j da sie dojechac do 1, to z kazdego i<j tez (jedziemy prosto i wlaczamy sie w trase j).
//    Wiec aby startowe byly i..j, trzeba dokladnie L[j]+R[i] ulic.
// 4. L rosnie z j, a R maleje z i, wiec najdluzszy przedzial z L[j]+R[i]<=k znajdujemy dwoma wskaznikami.
// 5. Odpowiedz to liczba nowych startowych, czyli wynik minus te z L+R=0.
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

int n,m,p,k;

// e[g] = wysokosci ulic w g-tej z kolei przerwie; zwraca ile brakuje po przejsciu g przerw
vector<int> need(vector<vector<int>> &e){
    vector<int> res={0},lis;               // lis na liczbach przeciwnych (ma byc niemalejacy)
    for(int g=1;g<n;g++){
        // rosnaco po wysokosci i bez powtorzen, wiec z jednej przerwy wezmiemy najwyzej jedna ulice
        sort(e[g].begin(),e[g].end());
        e[g].erase(unique(e[g].begin(),e[g].end()),e[g].end());
        for(int h:e[g]){
            auto it=upper_bound(lis.begin(),lis.end(),-h);
            if(it==lis.end()) lis.pb(-h); else *it=-h;
        }
        res.pb(g-(int)lis.size());
    }
    return res;
}

void solve(){
    cin >> n >> m >> p >> k;
    vector<vector<int>> W(n),E(n);
    for(int i=0,a,h,d;i<p;i++){
        cin >> a >> h >> d;
        if(d) W[a].pb(h); else E[n-a].pb(h);
    }
    vector<int> l=need(W),r=need(E);       // L[j]=l[j-1], R[i]=r[n-i]
    int best=0,old=0;
    for(int j=1,i=1;j<=n;j++){
        while(i<=j && l[j-1]+r[n-i]>k) i++;
        best=max(best,j-i+1);
        old+=(l[j-1]+r[n-j]==0);
    }
    cout << best-old << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
