// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczy sie tylko b = (a+1) mod s oraz p = liczba zajetych linijek biezacej strony. Pusta
//    linijka powstaje, gdy po utworze (nie ostatnim) p = s-1, i wtedy p wraca do 0.
// 2. Utwory z b=0 drukujemy na poczatku - nic nie zmieniaja.
// 3. W kazdej chwili zla jest tylko jedna wartosc b. Zachlan: bierzemy najliczniejsza
//    pozostala wartosc, a jesli jest zla, to druga pod wzgledem licznosci.
// 4. Dopoki najliczniejsza nie ma przewagi nad reszta, zawsze jest czym przeplatac i koszt
//    wynosi 0. Gdy ma przewage, inne utwory zuzywamy tylko wtedy, gdy trzeba, czyli najlepiej
//    jak sie da. Placimy, gdy zostala juz tylko jedna, zla wartosc.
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

typedef pair<int,int> pii;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    int n=rd(),s=rd(),p=0,cost=0;
    vector<int> head(s),nxt(n+1),cnt(s),ans;
    for(int i=1;i<=n;i++){
        int b=(rd()+1)%s;
        if(!b){ ans.pb(i); continue; }
        nxt[i]=head[b];
        head[b]=i;
        cnt[b]++;
    }
    priority_queue<pii> q; // (licznosc, wartosc)
    for(int b=1;b<s;b++) if(cnt[b]) q.push({cnt[b],b});
    while(!q.empty()){
        pii x=q.top();
        q.pop();
        if((p+x.second)%s==s-1 && !q.empty()){
            pii y=q.top();
            q.pop();
            q.push(x);
            x=y;
        }
        ans.pb(head[x.second]);
        head[x.second]=nxt[head[x.second]];
        if(--x.first) q.push(x);
        p=(p+x.second)%s;
        if(p==s-1 && !q.empty()) cost++, p=0;
    }
    cout<<cost<<endl;
    for(int i=0;i<n;i++) cout<<ans[i]<<(i+1<n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
