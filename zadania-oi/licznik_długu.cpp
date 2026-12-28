// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech s[i] = suma i-tych cyfr. Cyfra wyniku to (s[i] + przeniesienie) mod 10.
// 2. Pozycja z s = 9 przepuszcza przeniesienie, s >= 10 zawsze je tworzy, a s <= 8 zawsze je gubi.
// 3. Przeniesienie do i zalezy wiec od najblizszej pozycji j < i z s[j] != 9: jest rowne 1 gdy s[j] >= 10.
// 4. Pozycje z s != 9 trzymamy w zbiorze uporzadkowanym.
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
    int n,z;
    string a,b;
    cin >> n >> z >> a >> b;
    reverse(a.begin(),a.end());
    reverse(b.begin(),b.end());
    vector<int> d[2]={vector<int>(n+1),vector<int>(n+1)},s(n+1);
    set<int> st={0};                         // straznik: brak przeniesienia
    for(int i=1;i<=n;i++){
        if(i<n) d[0][i]=a[i-1]-'0', d[1][i]=b[i-1]-'0';
        s[i]=d[0][i]+d[1][i];
        if(s[i]!=9) st.insert(st.end(),i);
    }
    while(z--){
        char t;
        int i;
        cin >> t >> i;
        if(t=='S'){
            int j=*prev(st.lower_bound(i));
            cout << (s[i]+(s[j]>=10))%10 << '\n';
            continue;
        }
        int c;
        cin >> c;
        d[t=='Z'][i]=c;
        s[i]=d[0][i]+d[1][i];
        if(s[i]!=9) st.insert(i);
        else st.erase(i);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
